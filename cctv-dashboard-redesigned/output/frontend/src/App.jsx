import React, { useState, useEffect, useRef } from 'react';
import Hls from 'hls.js';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

// ─── Utility ────────────────────────────────────────────────────────────────
const formatDuration = (seconds) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
};

const now_wib = () => new Date().toLocaleString('id-ID', {
  timeZone: 'Asia/Jakarta', hour12: false,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit'
});

// ─── Icons ───────────────────────────────────────────────────────────────────
const Icon = ({ path, size = 16, color = 'currentColor', className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="1.5" strokeLinecap="round"
    strokeLinejoin="round" className={className}>
    <path d={path} />
  </svg>
);

const ICONS = {
  camera: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
  reload: "M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15",
  chart:  "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  close:  "M6 18L18 6M6 6l12 12",
  logout: "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1",
  grid:   "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z",
  list:   "M4 6h16M4 10h16M4 14h16M4 18h16",
  warn:   "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z",
  lock:   "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
  user:   "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
};

// ─── Styles (inline) ──────────────────────────────────────────────────────────
const css = {
  // Login
  loginWrap: {
    minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
    background:'#0a0a0a', fontFamily:"'IBM Plex Mono', monospace",
    position:'relative', overflow:'hidden'
  },
  loginBox: {
    width:380, padding:'48px 40px', background:'#111111',
    border:'1px solid #222222', position:'relative', zIndex:1
  },
  loginHeader: {
    marginBottom:40
  },
  loginTag: {
    fontFamily:"'Barlow Condensed', sans-serif",
    fontSize:10, letterSpacing:4, color:'#d97706',
    textTransform:'uppercase', marginBottom:12, display:'block'
  },
  loginTitle: {
    fontFamily:"'Barlow Condensed', sans-serif",
    fontSize:32, fontWeight:700, color:'#e8e8e8',
    letterSpacing:1, lineHeight:1.1
  },
  loginSubtitle: {
    marginTop:6, fontSize:11, color:'#555555'
  },
  fieldLabel: {
    display:'block', fontSize:10, letterSpacing:2,
    color:'#666666', textTransform:'uppercase', marginBottom:6
  },
  fieldInput: {
    width:'100%', background:'#0a0a0a', border:'1px solid #222222',
    color:'#e8e8e8', fontFamily:"'IBM Plex Mono', monospace",
    fontSize:13, padding:'10px 12px', outline:'none',
    transition:'border-color .15s'
  },
  loginBtn: {
    width:'100%', padding:'12px', marginTop:28,
    background:'#d97706', border:'none', color:'#0a0a0a',
    fontFamily:"'Barlow Condensed', sans-serif", fontSize:14,
    fontWeight:700, letterSpacing:3, textTransform:'uppercase',
    cursor:'pointer', transition:'background .15s'
  },
  loginError: {
    marginTop:12, padding:'8px 12px', background:'rgba(220,38,38,.12)',
    border:'1px solid rgba(220,38,38,.3)', color:'#f87171',
    fontSize:11
  },
  // App shell
  shell: {
    display:'flex', height:'100vh', overflow:'hidden',
    fontFamily:"'IBM Plex Mono', monospace", background:'#0a0a0a'
  },
  // Sidebar
  sidebar: {
    width:220, background:'#111111', borderRight:'1px solid #1a1a1a',
    display:'flex', flexDirection:'column', flexShrink:0
  },
  sidebarTop: {
    padding:'24px 20px 20px', borderBottom:'1px solid #1a1a1a'
  },
  sidebarTag: {
    fontSize:9, letterSpacing:3, color:'#d97706',
    textTransform:'uppercase', marginBottom:8, display:'block'
  },
  sidebarTitle: {
    fontFamily:"'Barlow Condensed', sans-serif",
    fontSize:20, fontWeight:700, color:'#e8e8e8', letterSpacing:1
  },
  sidebarBottom: {
    marginTop:'auto', padding:'16px 20px', borderTop:'1px solid #1a1a1a'
  },
  sidebarUserName: {
    fontSize:12, color:'#e8e8e8', fontWeight:500
  },
  sidebarUserRole: {
    fontSize:10, color:'#555555', textTransform:'uppercase',
    letterSpacing:1, marginTop:2
  },
  logoutBtn: {
    display:'flex', alignItems:'center', gap:8, marginTop:12,
    padding:'7px 10px', background:'transparent',
    border:'1px solid #222222', color:'#666666',
    fontFamily:"'IBM Plex Mono', monospace", fontSize:11,
    cursor:'pointer', width:'100%', transition:'all .15s'
  },
  // Topbar
  topbar: {
    height:48, background:'#111111', borderBottom:'1px solid #1a1a1a',
    display:'flex', alignItems:'center', justifyContent:'space-between',
    padding:'0 24px', flexShrink:0
  },
  statPill: {
    display:'flex', alignItems:'center', gap:6,
    fontSize:11, color:'#666666'
  },
  dot: (color) => ({
    width:6, height:6, borderRadius:'50%', background:color, flexShrink:0
  }),
  viewBtn: (active) => ({
    padding:'4px 8px', background: active ? '#1f1f1f' : 'transparent',
    border:'1px solid', borderColor: active ? '#333333' : 'transparent',
    color: active ? '#e8e8e8' : '#555555', cursor:'pointer',
    transition:'all .15s'
  }),
  // Main area
  main: {
    flex:1, display:'flex', flexDirection:'column', overflow:'hidden'
  },
  content: {
    flex:1, overflowY:'auto', padding:20
  },
  grid: {
    display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(420px,1fr))',
    gap:16
  },
  // Stream card
  card: {
    background:'#111111', border:'1px solid #1a1a1a',
    overflow:'hidden', display:'flex', flexDirection:'column'
  },
  cardHeader: {
    padding:'10px 14px', display:'flex', alignItems:'center',
    justifyContent:'space-between', borderBottom:'1px solid #1a1a1a',
    background:'#0f0f0f'
  },
  cardTitle: {
    fontFamily:"'Barlow Condensed', sans-serif",
    fontSize:15, fontWeight:600, color:'#e8e8e8', letterSpacing:.5
  },
  cardLocation: {
    fontSize:10, color:'#555555', marginTop:1
  },
  statusBadge: (st) => ({
    fontSize:9, letterSpacing:2, textTransform:'uppercase', fontWeight:500,
    padding:'3px 8px', border:'1px solid',
    color: st==='ready' ? '#16a34a' : st==='error' ? '#dc2626' : '#ca8a04',
    borderColor: st==='ready' ? '#14532d' : st==='error' ? '#7f1d1d' : '#713f12',
    background: st==='ready' ? 'rgba(22,163,74,.08)' : st==='error' ? 'rgba(220,38,38,.08)' : 'rgba(202,138,4,.08)'
  }),
  videoWrap: {
    aspectRatio:'16/9', position:'relative', background:'#080808', overflow:'hidden'
  },
  videoOverlay: {
    position:'absolute', inset:0, display:'flex', flexDirection:'column',
    alignItems:'center', justifyContent:'center', background:'#080808'
  },
  cardFooter: {
    padding:'10px 14px', borderTop:'1px solid #1a1a1a',
    display:'grid', gridTemplateColumns:'1fr 1fr', gap:8
  },
  statBox: {
    padding:'6px 8px', background:'#0a0a0a', border:'1px solid #181818'
  },
  statLabel: {
    fontSize:9, letterSpacing:1.5, color:'#555555',
    textTransform:'uppercase', display:'block'
  },
  statValue: (color='#e8e8e8') => ({
    fontSize:13, color, fontWeight:500, marginTop:2, display:'block', fontFamily:"'IBM Plex Mono', monospace"
  }),
  cardActions: {
    padding:'10px 14px', borderTop:'1px solid #1a1a1a',
    display:'flex', gap:8
  },
  actionBtn: (variant='default') => ({
    flex:1, padding:'7px 12px', fontSize:10, letterSpacing:2,
    textTransform:'uppercase', fontWeight:500, cursor:'pointer',
    fontFamily:"'Barlow Condensed', sans-serif", border:'1px solid',
    transition:'all .15s',
    ...(variant==='primary' ? {
      background:'transparent', borderColor:'#444444', color:'#aaaaaa'
    } : {
      background:'transparent', borderColor:'#222222', color:'#555555'
    })
  }),
  // Analytics Modal
  modalBg: {
    position:'fixed', inset:0, background:'rgba(0,0,0,.85)',
    display:'flex', alignItems:'center', justifyContent:'center',
    zIndex:100, padding:20
  },
  modalBox: {
    background:'#111111', border:'1px solid #222222',
    width:'100%', maxWidth:840, maxHeight:'90vh',
    overflow:'auto', display:'flex', flexDirection:'column'
  },
  modalHeader: {
    padding:'18px 24px', borderBottom:'1px solid #1a1a1a',
    display:'flex', alignItems:'center', justifyContent:'space-between',
    position:'sticky', top:0, background:'#111111', zIndex:1
  },
  modalTitle: {
    fontFamily:"'Barlow Condensed', sans-serif",
    fontSize:20, fontWeight:700, color:'#e8e8e8', letterSpacing:1
  },
  chartBtn: (active) => ({
    padding:'4px 12px', fontSize:10, letterSpacing:2,
    textTransform:'uppercase', cursor:'pointer', border:'1px solid',
    fontFamily:"'IBM Plex Mono', monospace",
    background: active ? '#1f1f1f' : 'transparent',
    borderColor: active ? '#d97706' : '#222222',
    color: active ? '#d97706' : '#555555',
    transition:'all .15s'
  }),
  modalStatGrid: {
    display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:1,
    background:'#1a1a1a', border:'1px solid #1a1a1a'
  },
  modalStatBox: {
    background:'#111111', padding:'14px 16px'
  },
};

// ─── Clock ────────────────────────────────────────────────────────────────────
const Clock = () => {
  const [t, setT] = useState(now_wib());
  useEffect(() => {
    const i = setInterval(() => setT(now_wib()), 1000);
    return () => clearInterval(i);
  }, []);
  return <span style={{fontSize:11, color:'#555555', letterSpacing:.5}}>{t} WIB</span>;
};

// ─── Login ────────────────────────────────────────────────────────────────────
const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusU, setFocusU] = useState(false);
  const [focusP, setFocusP] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok) { onLogin(data.user, data.token); }
      else { setError(data.error || 'Authentication failed'); }
    } catch { setError('Connection error — check backend'); }
    finally { setLoading(false); }
  };

  return (
    <div style={css.loginWrap}>
      {/* Grid texture */}
      <div style={{
        position:'absolute', inset:0, opacity:.03,
        backgroundImage:'linear-gradient(#e8e8e8 1px, transparent 1px), linear-gradient(90deg, #e8e8e8 1px, transparent 1px)',
        backgroundSize:'40px 40px'
      }} />
      {/* Corner marks */}
      {['top:0;left:0', 'top:0;right:0', 'bottom:0;left:0', 'bottom:0;right:0'].map((pos, i) => (
        <div key={i} style={{
          position:'absolute', width:20, height:20,
          ...Object.fromEntries(pos.split(';').map(p => p.split(':'))),
          borderTop: i<2 ? '1px solid #333' : 'none',
          borderBottom: i>=2 ? '1px solid #333' : 'none',
          borderLeft: i%2===0 ? '1px solid #333' : 'none',
          borderRight: i%2===1 ? '1px solid #333' : 'none',
        }} />
      ))}
      <div style={css.loginBox}>
        {/* Amber top bar */}
        <div style={{
          position:'absolute', top:0, left:0, right:0, height:2, background:'#d97706'
        }} />
        <div style={css.loginHeader}>
          <span style={css.loginTag}>SURVEILLANCE SYSTEM // AUTH</span>
          <div style={css.loginTitle}>CCTV<br/>CONTROL ROOM</div>
          <div style={css.loginSubtitle}>Authorized access only</div>
        </div>
        <form onSubmit={handleSubmit}>
          <div style={{marginBottom:16}}>
            <label style={css.fieldLabel}>// USER_ID</label>
            <input
              type="text" required value={username}
              onChange={e => setUsername(e.target.value)}
              onFocus={() => setFocusU(true)} onBlur={() => setFocusU(false)}
              style={{...css.fieldInput, borderColor: focusU ? '#d97706' : '#222222'}}
              placeholder="enter username"
              autoComplete="username"
            />
          </div>
          <div>
            <label style={css.fieldLabel}>// PASSKEY</label>
            <input
              type="password" required value={password}
              onChange={e => setPassword(e.target.value)}
              onFocus={() => setFocusP(true)} onBlur={() => setFocusP(false)}
              style={{...css.fieldInput, borderColor: focusP ? '#d97706' : '#222222'}}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>
          {error && <div style={css.loginError}>{error}</div>}
          <button
            type="submit" disabled={loading}
            style={{...css.loginBtn, opacity: loading ? .6 : 1}}
          >
            {loading ? 'AUTHENTICATING...' : 'AUTHENTICATE →'}
          </button>
        </form>
        <div style={{marginTop:20, fontSize:10, color:'#333333', textAlign:'center'}}>
          admin / admin123 &nbsp;·&nbsp; operator / operator123
        </div>
      </div>
    </div>
  );
};

// ─── Analytics Modal ──────────────────────────────────────────────────────────
const AnalyticsModal = ({ stream, onClose }) => {
  const [analytics, setAnalytics] = useState(null);
  const [chartType, setChartType] = useState('line');

  useEffect(() => {
    if (!stream) return;
    fetch(`/api/streams/${stream.id}/analytics`, { credentials:'include' })
      .then(r => r.json()).then(setAnalytics);
  }, [stream]);

  if (!analytics) return (
    <div style={css.modalBg}>
      <div style={{...css.modalBox, alignItems:'center', justifyContent:'center', height:300}}>
        <span style={{color:'#555555', fontSize:11, letterSpacing:2}}>LOADING ANALYTICS...</span>
      </div>
    </div>
  );

  const pieData = [
    { name: 'UPTIME', value: analytics.totalUptime, color: '#16a34a' },
    { name: 'DOWNTIME', value: analytics.totalDowntime, color: '#dc2626' }
  ];
  const historyData = [
    ...analytics.uptimeHistory.slice(-8).map((h,i) => ({
      label: `S${i+1}`, uptime: Math.floor(h.duration/60), downtime: 0
    })),
    ...analytics.downtimeHistory.slice(-8).map((h,i) => ({
      label: `E${i+1}`, uptime: 0, downtime: Math.floor(h.duration/60)
    }))
  ].slice(-10);

  const tooltipStyle = {
    contentStyle:{ background:'#111111', border:'1px solid #333333', fontFamily:"'IBM Plex Mono',monospace", fontSize:11 },
    labelStyle:{ color:'#888888' }, itemStyle:{ color:'#e8e8e8' }
  };

  return (
    <div style={css.modalBg} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={css.modalBox}>
        <div style={css.modalHeader}>
          <div>
            <span style={{fontSize:9, letterSpacing:3, color:'#d97706', textTransform:'uppercase', display:'block', marginBottom:4}}>
              STREAM ANALYTICS
            </span>
            <div style={css.modalTitle}>{stream.name}</div>
          </div>
          <button onClick={onClose} style={{
            background:'transparent', border:'1px solid #222222',
            color:'#666666', cursor:'pointer', padding:'6px 8px',
            display:'flex', alignItems:'center'
          }}>
            <Icon path={ICONS.close} size={14} />
          </button>
        </div>

        <div style={{padding:'20px 24px', display:'flex', gap:8, borderBottom:'1px solid #1a1a1a'}}>
          {['line','bar','pie'].map(t => (
            <button key={t} style={css.chartBtn(chartType===t)} onClick={() => setChartType(t)}>
              {t.toUpperCase()}
            </button>
          ))}
        </div>

        <div style={{padding:'20px 24px', background:'#0a0a0a', borderBottom:'1px solid #1a1a1a'}}>
          <ResponsiveContainer width="100%" height={240}>
            {chartType === 'pie' ? (
              <PieChart>
                <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={90} paddingAngle={2}>
                  {pieData.map((e,i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
                <Legend wrapperStyle={{fontFamily:"'IBM Plex Mono',monospace", fontSize:11}} />
              </PieChart>
            ) : chartType === 'bar' ? (
              <BarChart data={historyData}>
                <CartesianGrid strokeDasharray="2 4" stroke="#1a1a1a" />
                <XAxis dataKey="label" stroke="#333333" tick={{fill:'#666666', fontSize:10}} />
                <YAxis stroke="#333333" tick={{fill:'#666666', fontSize:10}} />
                <Tooltip {...tooltipStyle} />
                <Legend wrapperStyle={{fontFamily:"'IBM Plex Mono',monospace", fontSize:11}} />
                <Bar dataKey="uptime" fill="#16a34a" name="Uptime (min)" />
                <Bar dataKey="downtime" fill="#dc2626" name="Downtime (min)" />
              </BarChart>
            ) : (
              <LineChart data={historyData}>
                <CartesianGrid strokeDasharray="2 4" stroke="#1a1a1a" />
                <XAxis dataKey="label" stroke="#333333" tick={{fill:'#666666', fontSize:10}} />
                <YAxis stroke="#333333" tick={{fill:'#666666', fontSize:10}} />
                <Tooltip {...tooltipStyle} />
                <Legend wrapperStyle={{fontFamily:"'IBM Plex Mono',monospace", fontSize:11}} />
                <Line type="monotone" dataKey="uptime" stroke="#16a34a" strokeWidth={1.5} dot={false} name="Uptime (min)" />
                <Line type="monotone" dataKey="downtime" stroke="#dc2626" strokeWidth={1.5} dot={false} name="Downtime (min)" />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>

        <div style={{...css.modalStatGrid, margin:'20px 24px 24px'}}>
          {[
            { label:'TOTAL UPTIME', value: formatDuration(analytics.totalUptime), color:'#16a34a' },
            { label:'TOTAL DOWNTIME', value: formatDuration(analytics.totalDowntime), color:'#dc2626' },
            { label:'ERROR COUNT', value: analytics.errorCount, color:'#d97706' },
            { label:'UP SESSIONS', value: analytics.uptimeHistory.length, color:'#e8e8e8' },
          ].map((s,i) => (
            <div key={i} style={css.modalStatBox}>
              <span style={{fontSize:8, letterSpacing:2, color:'#555555', textTransform:'uppercase', display:'block'}}>{s.label}</span>
              <span style={{fontSize:18, color:s.color, fontFamily:"'IBM Plex Mono',monospace", fontWeight:500, display:'block', marginTop:6}}>{s.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Video Player ─────────────────────────────────────────────────────────────
const VideoPlayer = ({ stream, onStatusChange, onReload, token, compact }) => {
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [sessionTime, setSessionTime] = useState(0);
  const [showAnalytics, setShowAnalytics] = useState(false);

  useEffect(() => {
    const i = setInterval(() => setSessionTime(p => p+1), 1000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    if (!videoRef.current || !stream.url) return;
    const video = videoRef.current;
    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker:true, lowLatencyMode:true });
      hls.loadSource(stream.url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setStatus('ready'); setError(null);
        onStatusChange(stream.id, 'online');
        video.play().catch(() => {});
      });
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          setStatus('error'); setError(data.type);
          onStatusChange(stream.id, 'offline', `Error: ${data.type}`);
        }
      });
      hlsRef.current = hls;
      return () => hls.destroy();
    }
  }, [stream.url]);

  const handleReload = () => {
    setStatus('loading'); setError(null); setSessionTime(0);
    if (hlsRef.current) hlsRef.current.destroy();
    onReload();
  };

  const statRows = [
    { label:'SESSION', value: formatDuration(sessionTime), color:'#e8e8e8' },
    { label:'UPTIME', value: `${stream.uptimePercentage}%`, color:'#16a34a' },
    { label:'DOWNTIME', value: `${stream.downtimePercentage}%`, color:'#dc2626' },
    { label:'AVG UP', value: `${stream.avgUptimeFormatted?.hours}h${stream.avgUptimeFormatted?.minutes}m`, color:'#888888' },
  ];

  return (
    <>
      <div style={css.card}>
        {/* Card Header */}
        <div style={css.cardHeader}>
          <div>
            <div style={{display:'flex', alignItems:'center', gap:8}}>
              <Icon path={ICONS.camera} size={13} color="#555555" />
              <span style={css.cardTitle}>{stream.name}</span>
            </div>
            <div style={css.cardLocation}>{stream.location} · {stream.region}</div>
          </div>
          <span style={css.statusBadge(status)}>
            {status==='ready' ? '● LIVE' : status==='error' ? '● ERROR' : '● INIT'}
          </span>
        </div>

        {/* Video */}
        <div style={css.videoWrap}>
          {status === 'loading' && (
            <div style={css.videoOverlay}>
              <div style={{
                width:32, height:32, border:'1px solid #333333',
                borderTop:'1px solid #d97706', borderRadius:'50%',
                animation:'spin 1s linear infinite', marginBottom:12
              }} />
              <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
              <span style={{fontSize:9, letterSpacing:3, color:'#444444', textTransform:'uppercase'}}>CONNECTING STREAM</span>
            </div>
          )}
          {status === 'error' && (
            <div style={css.videoOverlay}>
              <div style={{
                width:48, height:48, border:'1px solid #7f1d1d',
                display:'flex', alignItems:'center', justifyContent:'center', marginBottom:16
              }}>
                <Icon path={ICONS.warn} size={20} color="#dc2626" />
              </div>
              <span style={{fontSize:10, letterSpacing:2, color:'#dc2626', textTransform:'uppercase', marginBottom:4}}>STREAM OFFLINE</span>
              <span style={{fontSize:10, color:'#333333', marginBottom:16}}>downtime: {stream.downtimePercentage}%</span>
              <button onClick={handleReload} style={{
                display:'flex', alignItems:'center', gap:6, padding:'6px 14px',
                background:'transparent', border:'1px solid #333333', color:'#888888',
                fontFamily:"'IBM Plex Mono',monospace", fontSize:10, letterSpacing:2,
                textTransform:'uppercase', cursor:'pointer'
              }}>
                <Icon path={ICONS.reload} size={11} /> RELOAD
              </button>
            </div>
          )}
          <video
            ref={videoRef}
            style={{width:'100%', height:'100%', objectFit:'cover', display:'block'}}
            controls muted playsInline
          />
          {/* Live indicator overlay */}
          {status === 'ready' && (
            <div style={{
              position:'absolute', top:8, left:8,
              background:'rgba(0,0,0,.7)', padding:'3px 8px',
              display:'flex', alignItems:'center', gap:5
            }}>
              <div style={{
                width:5, height:5, borderRadius:'50%', background:'#dc2626',
                animation:'pulse 1.5s ease-in-out infinite'
              }} />
              <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}`}</style>
              <span style={{fontSize:9, letterSpacing:2, color:'#e8e8e8'}}>REC</span>
            </div>
          )}
        </div>

        {/* Stats */}
        <div style={css.cardFooter}>
          {statRows.map((s, i) => (
            <div key={i} style={css.statBox}>
              <span style={css.statLabel}>{s.label}</span>
              <span style={css.statValue(s.color)}>{s.value}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={css.cardActions}>
          <button onClick={handleReload} style={css.actionBtn('primary')}>
            <span style={{display:'flex', alignItems:'center', justifyContent:'center', gap:5}}>
              <Icon path={ICONS.reload} size={11} /> RELOAD
            </span>
          </button>
          <button onClick={() => setShowAnalytics(true)} style={css.actionBtn()}>
            <span style={{display:'flex', alignItems:'center', justifyContent:'center', gap:5}}>
              <Icon path={ICONS.chart} size={11} /> ANALYTICS
            </span>
          </button>
        </div>
      </div>

      {showAnalytics && (
        <AnalyticsModal stream={stream} onClose={() => setShowAnalytics(false)} />
      )}
    </>
  );
};

// ─── Sidebar Stream List ──────────────────────────────────────────────────────
const SidebarStreamList = ({ streams }) => (
  <div style={{flex:1, overflowY:'auto', padding:'12px 0'}}>
    <div style={{
      padding:'6px 20px 8px', fontSize:9, letterSpacing:2.5,
      color:'#444444', textTransform:'uppercase'
    }}>
      FEEDS ({streams.length})
    </div>
    {streams.map((s, i) => (
      <div key={s.id} style={{
        padding:'8px 20px', borderBottom:'1px solid #141414',
        display:'flex', alignItems:'center', gap:8
      }}>
        <div style={{
          width:5, height:5, borderRadius:'50%', flexShrink:0,
          background: s.currentStatus==='online' ? '#16a34a' : s.currentStatus==='offline' ? '#dc2626' : '#ca8a04'
        }} />
        <div style={{flex:1, minWidth:0}}>
          <div style={{fontSize:11, color:'#aaaaaa', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}}>
            {s.name}
          </div>
          <div style={{fontSize:9, color:'#444444', marginTop:1}}>{s.location}</div>
        </div>
      </div>
    ))}
  </div>
);

// ─── Main App ──────────────────────────────────────────────────────────────────
const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [streams, setStreams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    fetch('/api/auth/me', { credentials:'include' })
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) { setUser(data.user); setIsAuthenticated(true); } })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    const fetch_ = () => {
      fetch('/api/streams', {
        credentials:'include',
        headers: token ? { Authorization:`Bearer ${token}` } : {}
      }).then(r => r.json()).then(setStreams).catch(console.error);
    };
    fetch_();
    const i = setInterval(fetch_, 5000);
    return () => clearInterval(i);
  }, [isAuthenticated, token]);

  const handleLogin = (u, t) => { setUser(u); setToken(t); setIsAuthenticated(true); };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method:'POST', credentials:'include' });
    setIsAuthenticated(false); setUser(null); setToken(null); setStreams([]);
  };

  const handleStatusChange = async (id, status, errorMessage) => {
    await fetch(`/api/streams/${id}/status`, {
      method:'POST', credentials:'include',
      headers:{ 'Content-Type':'application/json' },
      body: JSON.stringify({ status, errorMessage })
    });
  };

  if (loading) return (
    <div style={{...css.loginWrap}}>
      <div style={{display:'flex', flexDirection:'column', alignItems:'center', gap:16}}>
        <div style={{
          width:36, height:36, border:'1px solid #222222',
          borderTop:'1px solid #d97706', borderRadius:'50%',
          animation:'spin 1s linear infinite'
        }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        <span style={{fontSize:9, letterSpacing:3, color:'#444444', textTransform:'uppercase'}}>INITIALIZING</span>
      </div>
    </div>
  );

  if (!isAuthenticated) return <LoginPage onLogin={handleLogin} />;

  const onlineCount = streams.filter(s => s.currentStatus === 'online').length;
  const avgUptime = streams.length
    ? (streams.reduce((a,s) => a + parseFloat(s.uptimePercentage||0), 0) / streams.length).toFixed(1)
    : 0;

  return (
    <div style={css.shell}>
      {/* Sidebar */}
      <div style={css.sidebar}>
        <div style={css.sidebarTop}>
          <span style={css.sidebarTag}>SURVEILLANCE // v1.0</span>
          <div style={css.sidebarTitle}>CCTV<br/>CONTROL</div>
        </div>

        <SidebarStreamList streams={streams} />

        <div style={css.sidebarBottom}>
          <div style={{display:'flex', alignItems:'center', gap:8, marginBottom:8}}>
            <div style={{
              width:24, height:24, background:'#1a1a1a',
              border:'1px solid #222222', display:'flex',
              alignItems:'center', justifyContent:'center'
            }}>
              <Icon path={ICONS.user} size={12} color="#666666" />
            </div>
            <div>
              <div style={css.sidebarUserName}>{user?.name}</div>
              <div style={css.sidebarUserRole}>{user?.role}</div>
            </div>
          </div>
          <button onClick={handleLogout} style={css.logoutBtn}>
            <Icon path={ICONS.logout} size={12} />
            <span>LOGOUT</span>
          </button>
        </div>
      </div>

      {/* Main */}
      <div style={css.main}>
        {/* Topbar */}
        <div style={css.topbar}>
          <div style={{display:'flex', alignItems:'center', gap:20}}>
            <div style={css.statPill}>
              <div style={css.dot('#16a34a')} />
              <span>{onlineCount}/{streams.length} ONLINE</span>
            </div>
            <div style={css.statPill}>
              <div style={css.dot('#d97706')} />
              <span>AVG UPTIME {avgUptime}%</span>
            </div>
          </div>
          <div style={{display:'flex', alignItems:'center', gap:12}}>
            <Clock />
            <div style={{display:'flex', gap:1}}>
              <button style={css.viewBtn(viewMode==='grid')} onClick={() => setViewMode('grid')}>
                <Icon path={ICONS.grid} size={13} />
              </button>
              <button style={css.viewBtn(viewMode==='list')} onClick={() => setViewMode('list')}>
                <Icon path={ICONS.list} size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={css.content}>
          <div style={viewMode === 'grid' ? css.grid : {display:'flex', flexDirection:'column', gap:16}}>
            {streams.map(stream => (
              <VideoPlayer
                key={stream.id}
                stream={stream}
                onStatusChange={handleStatusChange}
                onReload={() => {
                  fetch('/api/streams', { credentials:'include' })
                    .then(r => r.json()).then(setStreams).catch(console.error);
                }}
                token={token}
                compact={viewMode==='list'}
              />
            ))}
          </div>

          {streams.length === 0 && (
            <div style={{
              display:'flex', flexDirection:'column', alignItems:'center',
              justifyContent:'center', height:300, gap:12
            }}>
              <div style={{
                width:48, height:48, border:'1px solid #1a1a1a',
                display:'flex', alignItems:'center', justifyContent:'center'
              }}>
                <Icon path={ICONS.camera} size={20} color="#333333" />
              </div>
              <span style={{fontSize:9, letterSpacing:3, color:'#333333', textTransform:'uppercase'}}>
                NO STREAMS CONFIGURED
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
