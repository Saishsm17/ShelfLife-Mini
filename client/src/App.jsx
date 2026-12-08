import React from "react";
import { useEffect, useMemo, useState } from "react";
import {
  Apple, Bell, Boxes, CalendarDays, Check, ChevronDown, CircleAlert,
  Clock3, LayoutDashboard, Leaf, ListFilter, Pencil, Plus, Search,
  ShieldCheck, Trash2, TrendingDown, X, Sun, Moon, Eye, EyeOff,
  Mail, LockKeyhole, UserRound, ArrowRight, Sparkles
} from "lucide-react";

const API = import.meta.env.VITE_API_URL;
const categories = ["Fruits", "Vegetables", "Dairy", "Bakery", "Meat & Fish", "Beverages", "Snacks", "Other"];
const emptyForm = { name: "", category: "Fruits", quantity: "1", unit: "pcs", expiryDate: "" };

function getDaysLeft(dateString) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${dateString}T00:00:00`) - today) / 86400000);
}
function getStatus(dateString) {
  const days = getDaysLeft(dateString);
  if (days < 0) return "Expired";
  if (days <= 7) return "Expiring Soon";
  return "Safe";
}
function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function ThemeButton({ theme, setTheme, className = "" }) {
  return <button className={`icon-button theme-toggle ${className}`} aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
    title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
    onClick={() => setTheme(current => current === "light" ? "dark" : "light")}>
    {theme === "light" ? <Moon size={18}/> : <Sun size={18}/>}
  </button>;
}

function AuthScreen({ theme, setTheme, onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function changeMode(next) {
    setMode(next); setError(""); setForm({ name: "", email: "", password: "" });
  }

  async function submit(event) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const response = await fetch(`${API}/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Authentication failed.");
      onAuthenticated(data);
    } catch (err) {
      setError(err.message || "Could not connect to the server. Please try again.");
    } finally { setLoading(false); }
  }

  return <div className="auth-screen" data-theme={theme}>
    <div className="auth-background">
      <span className="auth-blob blob-one"/><span className="auth-blob blob-two"/><span className="auth-blob blob-three"/>
      <div className="auth-grid-pattern"/>
    </div>
    <header className="auth-topbar">
      <div className="brand auth-brand"><div className="brand-mark"><Leaf size={23}/></div><div><strong>shelf<span>life</span></strong><small>SMART FOOD TRACKER</small></div></div>
      <div className="auth-top-right"><span className="auth-top-caption">A fresher way to manage your pantry</span><ThemeButton theme={theme} setTheme={setTheme}/></div>
    </header>

    <main className="auth-layout">
      <section className="auth-story">
        <div className="story-kicker"><Sparkles size={14}/> LESS WASTE. MORE GOODNESS.</div>
        <h1>Your food.<br/><em>Your time.<br/>Your fresh start.</em></h1>
        <p>Know what’s in your kitchen, keep an eye on expiry dates, and make every grocery purchase count.</p>
        <div className="story-points">
          <div><span className="story-check"><Check size={14}/></span><span><b>Stay ahead of expiry</b><small>See what needs to be used first.</small></span></div>
          <div><span className="story-check"><Check size={14}/></span><span><b>One simple pantry</b><small>All your food items in one place.</small></span></div>
          <div><span className="story-check"><Check size={14}/></span><span><b>Waste less every day</b><small>Make smarter choices for your home.</small></span></div>
        </div>
        <div className="floating-food food-card-one"><span>🥑</span><div><b>Fresh choices</b><small>Start with what you have</small></div></div>
        <div className="floating-food food-card-two"><span className="mini-status"/> <div><b>Expiry reminder</b><small>Keep your pantry in check</small></div></div>
      </section>

      <section className="auth-card-wrap">
        <div className="auth-card">
          <div className="auth-card-top">
            <div className="auth-symbol"><Leaf size={22}/></div>
            <span className="secure-label"><span/> YOUR PANTRY, PROTECTED</span>
          </div>
          <div className="auth-heading">
            <div className="auth-eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</div>
            <h2>{mode === "login" ? "Good to see you." : "Create your account."}</h2>
            <p>{mode === "login" ? "Sign in to pick up where you left off." : "A smarter, fresher pantry starts here."}</p>
          </div>
          <div className="auth-tabs">
            <button className={mode === "login" ? "selected" : ""} onClick={() => changeMode("login")} type="button">Sign in</button>
            <button className={mode === "register" ? "selected" : ""} onClick={() => changeMode("register")} type="button">Create account</button>
          </div>
          <form className="auth-form" onSubmit={submit}>
            {mode === "register" && <label>Full name<div className="auth-input"><UserRound size={17}/><input required autoComplete="name" placeholder="Your name" value={form.name} onChange={e => setForm({...form, name:e.target.value})}/></div></label>}
            <label>Email address<div className="auth-input"><Mail size={17}/><input required type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({...form, email:e.target.value})}/></div></label>
            <label>Password<div className="auth-input"><LockKeyhole size={17}/><input required minLength={8} type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="At least 8 characters" value={form.password} onChange={e => setForm({...form, password:e.target.value})}/><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
            {error && <div className="auth-error"><CircleAlert size={15}/>{error}</div>}
            <button className="auth-submit" disabled={loading} type="submit">{loading ? "Please wait..." : mode === "login" ? "Sign in to ShelfLife" : "Create my account"}<ArrowRight size={17}/></button>
          </form>
          <div className="auth-switch">{mode === "login" ? "New to ShelfLife?" : "Already have an account?"} <button type="button" onClick={() => changeMode(mode === "login" ? "register" : "login")}>{mode === "login" ? "Create an account" : "Sign in"}</button></div>
          <div className="auth-privacy"><LockKeyhole size={12}/> Your pantry data is private to your account.</div>
        </div>
        <div className="auth-card-shadow"/>
      </section>
    </main>
    <footer className="auth-footer"><span>© 2026 ShelfLife</span><span>Small steps towards a less wasteful kitchen <Leaf size={13}/></span></footer>
  </div>;
}

function Dashboard({ user, token, onLogout, theme, setTheme }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const authHeaders = { Authorization: `Bearer ${token}` };
  async function loadItems() {
    try {
      const response = await fetch(`${API}/items`, { headers: authHeaders });
      if (response.status === 401) { onLogout(); return; }
      if (!response.ok) throw new Error("Unable to load your food items.");
      setItems(await response.json()); setError("");
    } catch {
      setError("Backend not connected. Start the Express server on port 5000.");
    } finally { setLoading(false); }
  }
  useEffect(() => { loadItems(); }, []);

  const counts = useMemo(() => ({
    total: items.length,
    safe: items.filter(x => getStatus(x.expiryDate) === "Safe").length,
    soon: items.filter(x => getStatus(x.expiryDate) === "Expiring Soon").length,
    expired: items.filter(x => getStatus(x.expiryDate) === "Expired").length
  }), [items]);

  const filteredItems = useMemo(() => items.filter(item => {
    return item.name.toLowerCase().includes(search.toLowerCase()) &&
      (statusFilter === "All" || getStatus(item.expiryDate) === statusFilter) &&
      (categoryFilter === "All" || item.category === categoryFilter);
  }), [items, search, statusFilter, categoryFilter]);

  function openAdd() { setEditingId(null); setForm(emptyForm); setError(""); setModalOpen(true); }
  function openEdit(item) {
    setEditingId(item.id);
    setForm({ name:item.name, category:item.category, quantity:String(item.quantity), unit:item.unit, expiryDate:item.expiryDate });
    setError(""); setModalOpen(true);
  }
  async function saveItem(event) {
    event.preventDefault(); setError("");
    try {
      const response = await fetch(editingId ? `${API}/items/${editingId}` : `${API}/items`, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type":"application/json", ...authHeaders }, body: JSON.stringify(form)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save item");
      await loadItems(); setModalOpen(false);
      setToast(editingId ? "Food item updated" : "Food item added"); setTimeout(() => setToast(""), 2600);
    } catch (err) { setError(err.message || "Something went wrong"); }
  }
  async function deleteItem(id) {
    if (!window.confirm("Delete this food item?")) return;
    try {
      const response = await fetch(`${API}/items/${id}`, { method:"DELETE", headers:authHeaders });
      if (!response.ok) throw new Error("Could not delete item");
      await loadItems(); setToast("Food item deleted"); setTimeout(() => setToast(""), 2600);
    } catch (err) { setError(err.message); }
  }

  const statCards = [
    { label:"Total items", value:counts.total, note:"In your pantry", icon:Boxes, color:"mint" },
    { label:"Fresh & safe", value:counts.safe, note:"More than 7 days", icon:ShieldCheck, color:"green" },
    { label:"Expiring soon", value:counts.soon, note:"Within 7 days", icon:Clock3, color:"amber" },
    { label:"Expired items", value:counts.expired, note:"Need your attention", icon:CircleAlert, color:"rose" }
  ];

  return <div className="app-shell" data-theme={theme}>
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Leaf size={23}/></div><div><strong>shelf<span>life</span></strong><small>SMART FOOD TRACKER</small></div></div>
      <div className="side-label">WORKSPACE</div>
      <button className="nav-item active"><LayoutDashboard size={18}/> Dashboard</button>
      <button className="nav-item" onClick={() => {setStatusFilter("All");document.getElementById("inventory")?.scrollIntoView({behavior:"smooth"});}}><Boxes size={18}/> Food inventory</button>
      <div className="side-label second-label">YOUR PANTRY</div>
      <div className="pantry-tip"><div className="tip-icon"><Apple size={19}/></div><strong>Eat well. Waste less.</strong><p>A little planning makes a big difference to your food waste.</p><div className="tip-line"><span/></div><small>Every item counts!</small></div>
      <div className="sidebar-bottom">
        <div className="avatar">{(user.name || "U").slice(0,1).toUpperCase()}</div>
        <div className="profile"><strong>{user.name}</strong><small>{user.email}</small></div>
        <button className="logout-mini" onClick={onLogout} title="Sign out">↗</button>
      </div>
    </aside>
    <main className="main-content">
      <header className="topbar">
        <div className="breadcrumb">Workspace <span>/</span> <b>Dashboard</b></div>
        <div className="top-actions">
          <div className="date-chip"><CalendarDays size={16}/>{new Date().toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})}</div>
          <ThemeButton theme={theme} setTheme={setTheme}/>
          <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18}/><i/></button>
          <button className="top-add" onClick={openAdd}><Plus size={17}/> Add food</button>
          <button className="signout-button" onClick={onLogout}>Sign out</button>
        </div>
      </header>
      <section className="welcome-row">
        <div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR KITCHEN, IN CONTROL</div><h1>Good food deserves<br/><em>to be enjoyed.</em></h1><p className="welcome-sub">Welcome, {user.name.split(" ")[0]}. Keep track of what’s fresh, what’s next, and what needs your attention.</p></div>
        <div className="hero-art"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-leaf"><Leaf size={76} strokeWidth={1.15}/></div><span className="float-dot dot-a"/><span className="float-dot dot-b"/><div className="hero-note"><span>✳</span> Fresh starts here</div></div>
      </section>
      {error && <div className="error-banner">{error}<button onClick={() => setError("")}><X size={15}/></button></div>}
      <section className="stats-grid">{statCards.map(({label,value,note,icon:Icon,color})=><article className="stat-card" key={label}><div className={`stat-icon ${color}`}><Icon size={20}/></div><div className="stat-label">{label}</div><div className="stat-bottom"><strong>{value}</strong><span>{note}</span></div></article>)}</section>
      <section className="attention-panel"><div className="attention-icon"><TrendingDown size={19}/></div><div className="attention-copy"><strong>{counts.soon+counts.expired===0?"Your pantry is looking good!":`${counts.soon+counts.expired} item${counts.soon+counts.expired>1?"s":""} need your attention`}</strong><span>{counts.expired} expired · {counts.soon} expiring soon. Check these items before planning your next meal.</span></div><button onClick={()=>{setStatusFilter("Expiring Soon");document.getElementById("inventory")?.scrollIntoView({behavior:"smooth"});}}>Review items <span>↗</span></button></section>
      <section className="inventory-section" id="inventory">
        <div className="section-heading"><div><div className="eyebrow">PANTRY OVERVIEW</div><h2>Food inventory <span>{items.length}</span></h2><p>Everything you have, all in one place.</p></div><button className="primary-button" onClick={openAdd}><Plus size={17}/> Add new item</button></div>
        <div className="filter-bar">
          <div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search your food..."/></div>
          <div className="filter-select"><ListFilter size={16}/><select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)}><option value="All">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></div>
          <div className="filter-select"><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option>All</option><option>Safe</option><option>Expiring Soon</option><option>Expired</option></select></div>
        </div>
        <div className="table-wrap"><table><thead><tr><th>FOOD ITEM</th><th>CATEGORY</th><th>QUANTITY</th><th>EXPIRY DATE</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>
          {loading?<tr><td colSpan="6" className="empty-state">Loading your pantry...</td></tr>:filteredItems.length===0?<tr><td colSpan="6" className="empty-state"><div className="empty-illustration">🥬</div><strong>No food items found</strong><span>Add your first item or adjust your filters.</span><button onClick={openAdd}>Add food item</button></td></tr>:filteredItems.map(item=>{
            const status=getStatus(item.expiryDate), days=getDaysLeft(item.expiryDate);
            const emoji=item.category==="Fruits"?"🍎":item.category==="Vegetables"?"🥦":item.category==="Dairy"?"🥛":item.category==="Bakery"?"🥖":item.category==="Meat & Fish"?"🐟":item.category==="Beverages"?"🧃":item.category==="Snacks"?"🥨":"🥫";
            return <tr key={item.id}><td><div className="product-cell"><div className="food-avatar">{emoji}</div><strong>{item.name}</strong></div></td><td><span className="category-text">{item.category}</span></td><td>{item.quantity} <span className="unit-text">{item.unit}</span></td><td><div className="expiry-date">{formatDate(item.expiryDate)}</div><small className="days-left">{days<0?`${Math.abs(days)} day${Math.abs(days)===1?"":"s"} ago`:days===0?"Expires today":`${days} days left`}</small></td><td><span className={`status-pill ${status.toLowerCase().replace(" ","-")}`}><i/>{status}</span></td><td><div className="row-actions"><button title="Edit" onClick={()=>openEdit(item)}><Pencil size={16}/></button><button title="Delete" onClick={()=>deleteItem(item.id)}><Trash2 size={16}/></button></div></td></tr>;
          })}
        </tbody></table></div>
        <div className="table-footer"><span>Showing <b>{filteredItems.length}</b> of <b>{items.length}</b> items</span><span>Sorted by nearest expiry date <ChevronDown size={14}/></span></div>
      </section>
      <footer className="footer"><span>© 2026 ShelfLife</span><span>Made with care for a less wasteful kitchen <Leaf size={13}/></span></footer>
    </main>
    {modalOpen&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModalOpen(false)}><form className="item-modal" onSubmit={saveItem}>
      <div className="modal-top"><div><div className="eyebrow">PANTRY MANAGEMENT</div><h2>{editingId?"Edit food item":"Add food item"}</h2><p>Keep your pantry fresh and up to date.</p></div><button type="button" className="close-button" onClick={()=>setModalOpen(false)}><X size={19}/></button></div>
      <label>Food name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Fresh strawberries"/></label>
      <div className="form-grid"><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Quantity<div className="quantity-input"><input required min="0.01" step="any" type="number" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/><select value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}><option>pcs</option><option>kg</option><option>g</option><option>litre</option><option>ml</option><option>pack</option></select></div></label></div>
      <label>Expiry date<input required type="date" value={form.expiryDate} onChange={e=>setForm({...form,expiryDate:e.target.value})}/></label>
      {error&&<div className="modal-error">{error}</div>}
      <div className="modal-actions"><button type="button" className="cancel-button" onClick={()=>setModalOpen(false)}>Cancel</button><button className="primary-button" type="submit"><Check size={17}/>{editingId?"Save changes":"Add to pantry"}</button></div>
    </form></div>}
    {toast&&<div className="toast"><Check size={17}/>{toast}</div>}
  </div>;
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("shelflife-theme") || "light");
  const [session, setSession] = useState(() => {
    try { return { token: localStorage.getItem("shelflife-token"), user: JSON.parse(localStorage.getItem("shelflife-user") || "null") }; }
    catch { return { token: null, user: null }; }
  });
  useEffect(() => { localStorage.setItem("shelflife-theme", theme); }, [theme]);

  function authenticate(data) {
    localStorage.setItem("shelflife-token", data.token);
    localStorage.setItem("shelflife-user", JSON.stringify(data.user));
    setSession({ token: data.token, user: data.user });
  }
  function logout() {
    localStorage.removeItem("shelflife-token");
    localStorage.removeItem("shelflife-user");
    setSession({ token: null, user: null });
  }

  useEffect(() => {
    if (!session.token) return;
    fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${session.token}` } })
      .then(async response => {
        if (!response.ok) throw new Error("Session expired");
        const user = await response.json();
        localStorage.setItem("shelflife-user", JSON.stringify(user));
        setSession(current => ({ ...current, user }));
      })
      .catch(() => logout());
  }, []);

  if (!session.token || !session.user) return <AuthScreen theme={theme} setTheme={setTheme} onAuthenticated={authenticate}/>;
  return <Dashboard user={session.user} token={session.token} onLogout={logout} theme={theme} setTheme={setTheme}/>;
}
