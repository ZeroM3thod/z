'use client';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface FieldState { value: string; status: 'idle'|'err'|'good'; msg: string; }
function useField(init=''):[FieldState,(v:string)=>void,(m:string)=>void,()=>void,()=>void]{
  const [state,setState]=useState<FieldState>({value:init,status:'idle',msg:''});
  const set   =(value:string)=>setState(s=>({...s,value}));
  const setErr=(msg:string)  =>setState(s=>({...s,status:'err',msg}));
  const setOk =()            =>setState(s=>({...s,status:'good',msg:''}));
  const clear =()            =>setState(s=>({...s,status:'idle',msg:''}));
  return [state,set,setErr,setOk,clear];
}

// Eye icons moved outside component (fixes re-render issues)
const EyeOpen = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
);
const EyeClosed = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

const COUNTRY_CODES = [
  {flag:'🇧🇩',code:'+880',name:'Bangladesh'},
  {flag:'🇺🇸',code:'+1',name:'United States'},
  {flag:'🇬🇧',code:'+44',name:'United Kingdom'},
  {flag:'🇮🇳',code:'+91',name:'India'},
  {flag:'🇵🇰',code:'+92',name:'Pakistan'},
  {flag:'🇦🇪',code:'+971',name:'UAE'},
  {flag:'🇸🇦',code:'+966',name:'Saudi Arabia'},
  {flag:'🇶🇦',code:'+974',name:'Qatar'},
  {flag:'🇰🇼',code:'+965',name:'Kuwait'},
  {flag:'🇴🇲',code:'+968',name:'Oman'},
  {flag:'🇧🇭',code:'+973',name:'Bahrain'},
  {flag:'🇾🇪',code:'+967',name:'Yemen'},
  {flag:'🇮🇷',code:'+98',name:'Iran'},
  {flag:'🇮🇶',code:'+964',name:'Iraq'},
  {flag:'🇯🇴',code:'+962',name:'Jordan'},
  {flag:'🇱🇧',code:'+961',name:'Lebanon'},
  {flag:'🇸🇾',code:'+963',name:'Syria'},
  {flag:'🇮🇱',code:'+972',name:'Israel'},
  {flag:'🇦🇫',code:'+93',name:'Afghanistan'},
  {flag:'🇲🇾',code:'+60',name:'Malaysia'},
  {flag:'🇸🇬',code:'+65',name:'Singapore'},
  {flag:'🇮🇩',code:'+62',name:'Indonesia'},
  {flag:'🇹🇭',code:'+66',name:'Thailand'},
  {flag:'🇵🇭',code:'+63',name:'Philippines'},
  {flag:'🇻🇳',code:'+84',name:'Vietnam'},
  {flag:'🇳🇵',code:'+977',name:'Nepal'},
  {flag:'🇱🇰',code:'+94',name:'Sri Lanka'},
  {flag:'🇲🇻',code:'+960',name:'Maldives'},
  {flag:'🇨🇳',code:'+86',name:'China'},
  {flag:'🇯🇵',code:'+81',name:'Japan'},
  {flag:'🇰🇷',code:'+82',name:'South Korea'},
  {flag:'🇹🇷',code:'+90',name:'Turkey'},
  {flag:'🇩🇪',code:'+49',name:'Germany'},
  {flag:'🇫🇷',code:'+33',name:'France'},
  {flag:'🇮🇹',code:'+39',name:'Italy'},
  {flag:'🇪🇸',code:'+34',name:'Spain'},
  {flag:'🇳🇱',code:'+31',name:'Netherlands'},
  {flag:'🇵🇹',code:'+351',name:'Portugal'},
  {flag:'🇧🇪',code:'+32',name:'Belgium'},
  {flag:'🇨🇭',code:'+41',name:'Switzerland'},
  {flag:'🇦🇹',code:'+43',name:'Austria'},
  {flag:'🇸🇪',code:'+46',name:'Sweden'},
  {flag:'🇳🇴',code:'+47',name:'Norway'},
  {flag:'🇩🇰',code:'+45',name:'Denmark'},
  {flag:'🇫🇮',code:'+358',name:'Finland'},
  {flag:'🇵🇱',code:'+48',name:'Poland'},
  {flag:'🇨🇿',code:'+420',name:'Czech Republic'},
  {flag:'🇭🇺',code:'+36',name:'Hungary'},
  {flag:'🇷🇴',code:'+40',name:'Romania'},
  {flag:'🇬🇷',code:'+30',name:'Greece'},
  {flag:'🇷🇺',code:'+7',name:'Russia'},
  {flag:'🇺🇦',code:'+380',name:'Ukraine'},
  {flag:'🇨🇦',code:'+1',name:'Canada'},
  {flag:'🇦🇺',code:'+61',name:'Australia'},
  {flag:'🇳🇿',code:'+64',name:'New Zealand'},
  {flag:'🇧🇷',code:'+55',name:'Brazil'},
  {flag:'🇲🇽',code:'+52',name:'Mexico'},
  {flag:'🇦🇷',code:'+54',name:'Argentina'},
  {flag:'🇨🇱',code:'+56',name:'Chile'},
  {flag:'🇨🇴',code:'+57',name:'Colombia'},
  {flag:'🇵🇪',code:'+51',name:'Peru'},
  {flag:'🇿🇦',code:'+27',name:'South Africa'},
  {flag:'🇳🇬',code:'+234',name:'Nigeria'},
  {flag:'🇬🇭',code:'+233',name:'Ghana'},
  {flag:'🇰🇪',code:'+254',name:'Kenya'},
  {flag:'🇪🇹',code:'+251',name:'Ethiopia'},
  {flag:'🇹🇿',code:'+255',name:'Tanzania'},
  {flag:'🇺🇬',code:'+256',name:'Uganda'},
  {flag:'🇪🇬',code:'+20',name:'Egypt'},
  {flag:'🇲🇦',code:'+212',name:'Morocco'},
  {flag:'🇹🇳',code:'+216',name:'Tunisia'},
  {flag:'🇩🇿',code:'+213',name:'Algeria'},
  {flag:'🇱🇾',code:'+218',name:'Libya'},
  {flag:'🇸🇩',code:'+249',name:'Sudan'},
];

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TAKEN_NAMES = ['admin','rakib','test','user','investor','support','seasonrise'];
const VALID_REFS  = ['RISE-RK-2025','RISE-AB-2025','VAULT-X-2025'];

export default function SignUpPage() {
  const router = useRouter();
  const canvasRef  = useRef<HTMLCanvasElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>|null>(null);
  const unTimer    = useRef<ReturnType<typeof setTimeout>|null>(null);

  const [toast,    setToast]    = useState({msg:'',type:'',show:false});
  const [rName,    setRName,    setRNameErr,  setRNameOk]              = useField();
  const [rUn,      setRUn,      ,             ,            clearRUn]   = useField();
  const [rUnMsg,   setRUnMsg]   = useState('');
  const [rUnStatus,setRUnStatus]= useState<'idle'|'err'|'good'|'checking'>('idle');
  const [rEmail,   setREmail,   setREmailErr, setREmailOk]             = useField();
  const [rPhone,   setRPhone,   setRPhoneErr, ,            clearRPhone]= useField();
  const [countryCode, setCountryCode] = useState('+880');
  const [rRef,     setRRef,     setRRefErr,   setRRefOk,   clearRRef]  = useField();
  const [rRefMsg,  setRRefMsg]  = useState('');
  const [rPw,      setRPw,      setRPwErr,    setRPwOk]                = useField();
  const [rPwShow,  setRPwShow]  = useState(false);
  const [pwStrength,setPwStrength]=useState(0);
  const [rCpw,     setRCpw,     setRCpwErr,   setRCpwOk,   clearRCpw] = useField();
  const [rCpwShow, setRCpwShow] = useState(false);
  const [rCpwMsg,  setRCpwMsg]  = useState('');
  const [rCpwMsgType,setRCpwMsgType]=useState<'err'|'ok'>('ok');
  const [rTerms,   setRTerms]   = useState(false);
  const [rTermsMsg,setRTermsMsg]= useState('');
  const [rLoading, setRLoading] = useState(false);

  /* BG Canvas */
  useEffect(()=>{
    const cvs=canvasRef.current;if(!cvs)return;
    const cx=cvs.getContext('2d')!;
    interface C{x:number;y:number;w:number;h:number;up:boolean;speed:number;phase:number;wick:number}
    interface L{pts:{x:number;y:number}[];speed:number;phase:number;amp:number}
    let W=0,H=0,candles:C[]=[],lines:L[]=[],t=0,id=0;
    const setup=()=>{
      W=cvs.width=window.innerWidth;H=cvs.height=window.innerHeight;
      const n=Math.floor(W/50);
      candles=Array.from({length:n},(_,i)=>({x:(i/n)*W+Math.random()*40,y:H*0.3+Math.random()*H*0.5,w:10+Math.random()*8,h:20+Math.random()*60,up:Math.random()>0.4,speed:0.2+Math.random()*0.4,phase:Math.random()*Math.PI*2,wick:8+Math.random()*20}));
      const pts=Math.ceil(W/40)+2;
      lines=[0,1,2,3].map(i=>({pts:Array.from({length:pts},(_,j)=>({x:j*40,y:H*(0.2+i*0.18)+Math.random()*60})),speed:0.15+i*0.05,phase:i*1.2,amp:18+i*8}));
    };
    const draw=()=>{
      cx.clearRect(0,0,W,H);t+=0.012;
      lines.forEach((l,i)=>{cx.beginPath();l.pts.forEach((p,j)=>{const y=p.y+Math.sin(t*l.speed+j*0.3+l.phase)*l.amp;j===0?cx.moveTo(p.x,y):cx.lineTo(p.x,y)});cx.strokeStyle=i%2===0?'rgba(74,103,65,0.8)':'rgba(184,147,90,0.6)';cx.lineWidth=1;cx.stroke()});
      candles.forEach(c=>{const bob=Math.sin(t*c.speed+c.phase)*8,x=c.x,y=c.y+bob;cx.strokeStyle='rgba(28,28,28,1)';cx.lineWidth=1;cx.beginPath();cx.moveTo(x+c.w/2,y-c.wick);cx.lineTo(x+c.w/2,y+c.h+c.wick);cx.stroke();cx.fillStyle=c.up?'rgba(74,103,65,1)':'rgba(184,147,90,1)';cx.fillRect(x,y,c.w,c.h);cx.strokeRect(x,y,c.w,c.h)});
      id=requestAnimationFrame(draw);
    };
    window.addEventListener('resize',setup);setup();draw();
    return()=>{window.removeEventListener('resize',setup);cancelAnimationFrame(id)};
  },[]);

  const showToast=useCallback((msg:string,type='')=>{
    setToast({msg,type,show:true});
    if(toastTimer.current)clearTimeout(toastTimer.current);
    toastTimer.current=setTimeout(()=>setToast(t=>({...t,show:false})),3500);
  },[]);

  const getStrength=(pw:string)=>{let s=0;if(pw.length>=8)s++;if(/[A-Z]/.test(pw))s++;if(/[0-9]/.test(pw))s++;if(/[^A-Za-z0-9]/.test(pw))s++;return s;};
  const strengthColor=(sc:number)=>sc<=1?'#b05252':sc<=2?'#b8935a':'#4a6741';
  const strengthLabel=(sc:number)=>['','Weak','Fair','Good','Strong'][sc]||'';

  const handleUnInput=(val:string)=>{
    setRUn(val);setRUnStatus('idle');setRUnMsg('');
    if(unTimer.current)clearTimeout(unTimer.current);
    const v=val.trim().toLowerCase();
    if(!v)return;
    if(v.length<3){setRUnStatus('err');setRUnMsg('⚠ Must be at least 3 characters.');return;}
    if(!/^[a-z0-9._]+$/.test(v)){setRUnStatus('err');setRUnMsg('⚠ Only letters, numbers, dots and underscores.');return;}
    setRUnStatus('checking');setRUnMsg('Checking availability…');
    unTimer.current=setTimeout(()=>{
      if(TAKEN_NAMES.includes(v)){setRUnStatus('err');setRUnMsg('✕ Username taken.');}
      else{setRUnStatus('good');setRUnMsg('✓ Username available!');}
    },900);
  };

  const handleRefBlur=()=>{
    const val=rRef.value.trim().toUpperCase();
    if(!val){setRRefMsg('');return;}
    if(VALID_REFS.includes(val)){setRRefOk();setRRefMsg('✓ Valid referral code applied!');}
    else{setRRefErr('✕ Invalid referral code.');setRRefMsg('');}
  };

  const handleCpwInput=(val:string)=>{
    setRCpw(val);
    if(!val){setRCpwMsg('');return;}
    if(rPw.value===val){setRCpwOk();setRCpwMsg('✓ Passwords match.');setRCpwMsgType('ok');}
    else{setRCpwErr('');setRCpwMsg('✕ Passwords do not match.');setRCpwMsgType('err');}
  };

  const handleRegister=(e:React.FormEvent)=>{
    e.preventDefault();
    let valid=true;
    if(!rName.value.trim()||rName.value.trim().length<2){setRNameErr('⚠ Please enter your full name.');valid=false;}else setRNameOk();
    if(!rUn.value.trim()||rUn.value.trim().length<3){setRUnStatus('err');setRUnMsg('⚠ Username must be at least 3 characters.');valid=false;}
    else if(TAKEN_NAMES.includes(rUn.value.trim().toLowerCase())){setRUnStatus('err');setRUnMsg('✕ Username already taken.');valid=false;}
    if(!rEmail.value){setREmailErr('⚠ Email is required.');valid=false;}
    else if(!EMAIL_RX.test(rEmail.value)){setREmailErr('⚠ Enter a valid email.');valid=false;}
    else setREmailOk();
    if(!rPw.value||rPw.value.length<8){setRPwErr('⚠ Password must be at least 8 characters.');valid=false;}
    if(!rCpw.value){setRCpwMsg('⚠ Please confirm your password.');setRCpwMsgType('err');valid=false;}
    else if(rPw.value!==rCpw.value){setRCpwMsg('✕ Passwords do not match.');setRCpwMsgType('err');valid=false;}
    if(!rTerms){setRTermsMsg('⚠ You must accept the Terms & Conditions.');valid=false;}else setRTermsMsg('');
    if(!valid){showToast('⚠ Please fix the errors above.','err');return;}
    setRLoading(true);
    setTimeout(()=>{setRLoading(false);showToast('✓ Account created! Please sign in.','ok');setTimeout(()=>router.push('/signin'),1800);},1500);
  };

  const cls=(s:'idle'|'err'|'good')=>'fi'+(s==='err'?' fi-err':s==='good'?' fi-good':'');

  return (
    <div className="signup-wrapper">
      <canvas ref={canvasRef} style={{position:'fixed',inset:0,width:'100%',height:'100%',pointerEvents:'none',zIndex:0,opacity:0.055}}/>
      <div className={`toast${toast.show?' show':''}${toast.type?' '+toast.type:''}`}>{toast.msg}</div>
      
      <a className="back-btn" href="/signin">
        <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
        Sign In
      </a>

      <div className="page-shell">
        <div className="auth-card" style={{maxWidth:'500px',marginTop:'60px'}}>
          <div className="card-logo">
            <div className="logo-icon"/>
            <div className="logo-name">Vault<span>X</span></div>
          </div>
          <h1 className="card-heading">Create account</h1>
          <p className="card-sub">Join thousands of investors growing capital through structured seasons.</p>
          
          <form className="form-stack" onSubmit={handleRegister} noValidate>
            {/* Full Name */}
            <div className="fg">
              <label className="fl">Full Name</label>
              <input className={cls(rName.status)} type="text" placeholder="Rakib Kowshar" autoComplete="name" value={rName.value} onChange={e=>setRName(e.target.value)}/>
              {rName.msg&&<div className="msg msg-err">{rName.msg}</div>}
            </div>

            {/* Username */}
            <div className="fg">
              <label className="fl">Username</label>
              <input className={'fi'+(rUnStatus==='err'?' fi-err':rUnStatus==='good'?' fi-good':'')} type="text" placeholder="rakib.investor" autoComplete="off" value={rUn.value} onChange={e=>handleUnInput(e.target.value)}/>
              {rUnMsg&&(
                <div className={`msg ${rUnStatus==='err'?'msg-err':rUnStatus==='good'?'msg-ok':'msg-info'}`}>
                  {rUnStatus==='checking'
                    ?<span style={{display:'inline-flex',alignItems:'center',gap:5}}><span className="un-spinner"/>{rUnMsg}</span>
                    :rUnMsg}
                </div>
              )}
            </div>

            {/* Email */}
            <div className="fg">
              <label className="fl">Email Address</label>
              <input className={cls(rEmail.status)} type="email" placeholder="you@example.com" autoComplete="email" value={rEmail.value} onChange={e=>setREmail(e.target.value)}/>
              {rEmail.msg&&<div className="msg msg-err">{rEmail.msg}</div>}
            </div>

            {/* Phone with Country Code */}
            <div className="fg">
              <label className="fl">Phone Number</label>
              <div className="phone-row">
                <select
                  className="phone-select"
                  value={countryCode}
                  onChange={e=>setCountryCode(e.target.value)}
                >
                  {COUNTRY_CODES.map((c,i)=>(
                    <option key={i} value={c.code}>{c.flag} {c.name} ({c.code})</option>
                  ))}
                </select>
                <input className={cls(rPhone.status)} type="tel" placeholder="1712-345678" autoComplete="tel" value={rPhone.value} onChange={e=>setRPhone(e.target.value)}/>
              </div>
              {rPhone.msg&&<div className="msg msg-err">{rPhone.msg}</div>}
            </div>

            {/* Referral Code */}
            <div className="fg">
              <label className="fl">Referral Code <span style={{fontSize:'.6rem',color:'var(--gold)',letterSpacing:'.08em'}}>(Optional)</span></label>
              <input 
                className={cls(rRef.status)} 
                type="text" 
                placeholder="e.g. RISE-RK-2025" 
                autoComplete="off" 
                value={rRef.value} 
                onChange={e=>{setRRef(e.target.value); setRRefMsg('');}} 
                onBlur={handleRefBlur}
              />
              {rRefMsg&&<div className={`msg ${rRef.status==='good'?'msg-ok':'msg-err'}`}>{rRefMsg}</div>}
              {rRef.msg&&<div className="msg msg-err">{rRef.msg}</div>}
            </div>

            {/* Password */}
            <div className="fg">
              <label className="fl">Password</label>
              <div className="pw-wrap">
                <input className={cls(rPw.status)} type={rPwShow?'text':'password'} placeholder="Create a strong password" autoComplete="new-password" value={rPw.value} onChange={e=>{setRPw(e.target.value);setPwStrength(getStrength(e.target.value));}}/>
                <button type="button" className="pw-eye" onClick={()=>setRPwShow(v=>!v)}>{rPwShow?<EyeClosed/>:<EyeOpen/>}</button>
              </div>
              <div className="strength-bar">
                {[1,2,3,4].map(i=>(
                  <div key={i} className="strength-seg" style={{background:rPw.value&&i<=pwStrength?strengthColor(pwStrength):'var(--parchment)'}}/>
                ))}
              </div>
              {rPw.value&&<div className={`msg ${pwStrength<=1?'msg-err':pwStrength<=2?'msg-info':'msg-ok'}`}>{strengthLabel(pwStrength)}</div>}
              {rPw.msg&&<div className="msg msg-err">{rPw.msg}</div>}
            </div>

            {/* Confirm Password */}
            <div className="fg">
              <label className="fl">Confirm Password</label>
              <div className="pw-wrap">
                <input className={cls(rCpw.status)} type={rCpwShow?'text':'password'} placeholder="Repeat your password" autoComplete="new-password" value={rCpw.value} onChange={e=>handleCpwInput(e.target.value)}/>
                <button type="button" className="pw-eye" onClick={()=>setRCpwShow(v=>!v)}>{rCpwShow?<EyeClosed/>:<EyeOpen/>}</button>
              </div>
              {rCpwMsg&&<div className={`msg ${rCpwMsgType==='ok'?'msg-ok':'msg-err'}`}>{rCpwMsg}</div>}
            </div>

            {/* Terms */}
            <label className="check-row" style={{marginTop:'2px'}}>
              <input type="checkbox" checked={rTerms} onChange={e=>{setRTerms(e.target.checked);if(e.target.checked)setRTermsMsg('');}}/>
              <span className="check-label">
                I agree to the{' '}
                <a onClick={(e)=>{e.stopPropagation(); showToast('Terms & Conditions — coming soon.');}}>Terms &amp; Conditions</a>
                {' '}and{' '}
                <a onClick={(e)=>{e.stopPropagation(); showToast('Privacy Policy — coming soon.');}}>Privacy Policy</a>
              </span>
            </label>
            {rTermsMsg&&<div className="msg msg-err">{rTermsMsg}</div>}

            <button type="submit" className="btn-primary" style={{marginTop:'6px'}} disabled={rLoading}>
              <span>{rLoading?'Creating account…':'Create Account →'}</span>
            </button>
          </form>

          <div className="switch-row">
            Already have an account?&nbsp;
            <button type="button" className="switch-link" onClick={()=>router.push('/signin')}>Sign in →</button>
          </div>
        </div>
      </div>

      <div className="page-caption">© 2025 VaultX · All rights reserved</div>

      <style jsx global>{`
        :root{--ink:#1c1c1c;--cream:#f6f1e9;--parchment:#ede7da;--gold:#b8935a;--gold-l:#d4aa72;--gold-d:#9a7a47;--sage:#4a6741;--charcoal:#2e2e2e;--surface:#faf7f2;--border:rgba(184,147,90,0.2);--text-secondary:#6b6459;--radius:4px;}
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth;height:100%}
        body{font-family:'DM Sans',sans-serif;background:var(--cream);color:var(--ink);min-height:100svh;overflow-x:hidden;-webkit-font-smoothing:antialiased}
        body::before{content:'';position:fixed;inset:0;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.022'/%3E%3C/svg%3E");pointer-events:none;z-index:1;opacity:.42}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:var(--parchment)}::-webkit-scrollbar-thumb{background:var(--gold);border-radius:10px}
      `}</style>

      <style jsx>{`
        .signup-wrapper{position:relative;z-index:1;min-height:100svh}
        
        /* Extra guarantees so all effects work reliably */
        .fi-err{border-color:#9b3a3a!important;box-shadow:0 0 0 3px rgba(155,58,58,.06)!important}
        .fi-good{border-color:var(--sage)!important;box-shadow:0 0 0 3px rgba(74,103,65,.06)!important}
        .msg-err{color:#9b3a3a!important}
        .msg-ok{color:var(--sage)!important}
        .msg-info{color:var(--text-secondary)!important}
        .check-label a{color:var(--gold)!important;text-decoration:underline!important;text-underline-offset:2px!important;cursor:pointer}
        .check-row input[type="checkbox"]{accent-color:var(--gold)!important}
        .btn-primary{position:relative;overflow:hidden;isolation:isolate}
        .btn-primary:hover{border-color:var(--gold)!important}
        .switch-link:hover{color:var(--gold-d)!important;text-decoration:underline!important;text-underline-offset:2px!important}
        .page-caption{color:rgba(107,100,89,.45)!important;pointer-events:none}

        /* === ORIGINAL STYLES (unchanged) === */
        .page-shell{position:relative;z-index:2;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:20px 16px 40px}
        @media(min-width:640px){.page-shell{justify-content:center;padding:40px 20px}}
        .back-btn{position:fixed;top:20px;left:20px;z-index:100;display:flex;align-items:center;gap:7px;background:rgba(246,241,233,0.9);backdrop-filter:blur(12px);border:1px solid var(--border);border-radius:100px;padding:8px 16px 8px 12px;font-size:.74rem;letter-spacing:.08em;text-transform:uppercase;color:var(--charcoal);cursor:pointer;text-decoration:none;transition:all .22s}
        .back-btn svg{width:14px;height:14px;stroke:var(--gold);stroke-width:2;fill:none;flex-shrink:0}
        .back-btn:hover{border-color:var(--gold);color:var(--gold)}
        .auth-card{background:rgba(250,247,242,0.92);backdrop-filter:blur(28px);border:1px solid var(--border);border-radius:16px;width:100%;max-width:500px;padding:36px 28px 32px;box-shadow:0 4px 32px rgba(184,147,90,.07);position:relative;margin-top:60px}
        @media(min-width:640px){.auth-card{padding:44px 40px 38px;margin-top:0}}
        .auth-card::before{content:'';position:absolute;top:0;left:50%;transform:translateX(-50%);width:40%;height:2px;background:linear-gradient(90deg,transparent,var(--gold),transparent);border-radius:0 0 4px 4px}
        .card-logo{display:flex;flex-direction:column;align-items:center;margin-bottom:28px}
        .logo-icon{width:40px;height:40px;background:var(--ink);border-radius:var(--radius);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;margin-bottom:10px}
        .logo-icon::after{content:'';position:absolute;bottom:7px;left:50%;transform:translateX(-50%);width:16px;height:1.5px;background:var(--gold);border-radius:2px;box-shadow:0 -5px 0 var(--gold-l),0 -10px 0 var(--cream)}
        .logo-name{font-family:'Cormorant Garamond',serif;font-size:1.45rem;font-weight:600;color:var(--ink);letter-spacing:.04em}
        .logo-name span{color:var(--gold)}
        .card-heading{font-family:'Cormorant Garamond',serif;font-size:clamp(1.5rem,4vw,2rem);font-weight:400;line-height:1.15;color:var(--ink);margin-bottom:6px}
        .card-sub{font-size:.8rem;color:var(--text-secondary);font-weight:300;line-height:1.6;margin-bottom:26px}
        .form-stack{display:flex;flex-direction:column;gap:14px}
        .fg{display:flex;flex-direction:column;gap:5px}
        .fl{font-size:.67rem;letter-spacing:.12em;text-transform:uppercase;color:var(--text-secondary)}
        .fi{padding:11px 13px;background:var(--parchment);border:1px solid var(--border);font-family:'DM Sans',sans-serif;font-size:.84rem;color:var(--ink);border-radius:var(--radius);outline:none;transition:border-color .2s,box-shadow .2s;width:100%}
        .fi:focus{border-color:var(--gold);box-shadow:0 0 0 3px rgba(184,147,90,.08)}
        .fi::placeholder{color:#bbb4ac}
        .pw-wrap{position:relative}
        .pw-wrap .fi{padding-right:40px}
        .pw-eye{position:absolute;right:12px;top:50%;transform:translateY(-50%);cursor:pointer;color:var(--text-secondary);transition:color .2s;background:none;border:none;padding:2px;display:flex;align-items:center}
        .pw-eye:hover{color:var(--gold)}
        .phone-row{display:flex;gap:8px}
        .phone-select{padding:10px 8px;background:var(--parchment);border:1px solid var(--border);border-radius:var(--radius);font-family:'DM Sans',sans-serif;font-size:.78rem;color:var(--ink);outline:none;transition:border-color .2s;cursor:pointer;flex-shrink:0;max-width:200px;-webkit-appearance:none;appearance:none;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 24 24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpolyline points='6 9 12 15 18 9' stroke='%236b6459' stroke-width='1.8' fill='none'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 6px center;background-size:14px;padding-right:24px}
        .phone-select:focus{border-color:var(--gold)}
        .phone-row .fi{flex:1}
        .msg{font-size:.71rem;letter-spacing:.03em;margin-top:2px;min-height:16px}
        .check-row{display:flex;align-items:flex-start;gap:10px;cursor:pointer}
        .check-row input[type="checkbox"]{width:16px;height:16px;flex-shrink:0;margin-top:2px;accent-color:var(--gold);cursor:pointer}
        .check-label{font-size:.78rem;color:var(--text-secondary);line-height:1.55}
        .btn-primary{width:100%;padding:13px;background:var(--ink);color:var(--cream);border:1px solid var(--ink);font-family:'DM Sans',sans-serif;font-size:.78rem;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;border-radius:var(--radius);transition:all .3s;position:relative;overflow:hidden;margin-top:4px}
        .btn-primary::after{content:'';position:absolute;inset:0;background:var(--gold);transform:scaleX(0);transform-origin:left;transition:transform .35s ease;z-index:0}
        .btn-primary span{position:relative;z-index:1}
        .btn-primary:hover{border-color:var(--gold)}
        .btn-primary:hover::after{transform:scaleX(1)}
        .btn-primary:active{transform:scale(.97)}
        .btn-primary:disabled{opacity:.5;cursor:not-allowed;transform:none}
        .btn-primary:disabled::after{display:none}
        .strength-bar{display:flex;gap:3px;margin-top:5px}
        .strength-seg{flex:1;height:3px;border-radius:100px;background:var(--parchment);transition:background .3s}
        .un-spinner{width:10px;height:10px;border-radius:50%;border:1.5px solid var(--border);border-top-color:var(--gold);animation:spin .7s linear infinite;display:inline-block}
        @keyframes spin{to{transform:rotate(360deg)}}
        .switch-row{text-align:center;margin-top:20px;font-size:.78rem;color:var(--text-secondary)}
        .switch-link{color:var(--gold);text-decoration:none;font-weight:500;cursor:pointer;transition:color .2s;border:none;background:none;font-family:'DM Sans',sans-serif;font-size:.78rem;padding:0}
        .toast{position:fixed;top:20px;left:50%;transform:translateX(-50%) translateY(-90px);background:rgba(28,28,28,.97);border:1px solid rgba(184,147,90,.3);border-radius:10px;padding:11px 24px;z-index:9000;color:var(--gold);font-size:.76rem;letter-spacing:.06em;box-shadow:0 8px 28px rgba(0,0,0,.15);transition:transform .4s cubic-bezier(.16,1,.3,1);white-space:nowrap;pointer-events:none}
        .toast.show{transform:translateX(-50%) translateY(0)}
        .toast.ok{border-color:rgba(74,103,65,.4);color:#6a8c60}
        .toast.err{border-color:rgba(155,58,58,.4);color:#c97070}
        .page-caption{position:fixed;bottom:16px;left:0;right:0;text-align:center;z-index:2;font-size:.65rem;letter-spacing:.08em;color:rgba(107,100,89,.45);pointer-events:none}
      `}</style>
    </div>
  );
}