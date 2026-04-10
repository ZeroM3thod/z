'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

type View = 'signin' | 'forgot';
type ToastType = 'ok' | 'err' | '';

interface FieldState { value: string; status: 'idle'|'err'|'good'; msg: string; }

function useField(init = ''): [FieldState,(v:string)=>void,(m:string)=>void,()=>void,()=>void] {
  const [state, setState] = useState<FieldState>({ value: init, status: 'idle', msg: '' });
  const set    = (value: string) => setState(s => ({ ...s, value }));
  const setErr = (msg: string)   => setState(s => ({ ...s, status: 'err', msg }));
  const setOk  = ()              => setState(s => ({ ...s, status: 'good', msg: '' }));
  const clear  = ()              => setState(s => ({ ...s, status: 'idle', msg: '' }));
  return [state, set, setErr, setOk, clear];
}

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RX = /^[0-9]{10,11}$/;

export default function SignInPage() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef<number>(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout>|null>(null);
  const cdTimer    = useRef<ReturnType<typeof setInterval>|null>(null);

  const [view,    setView]    = useState<View>('signin');
  const [toast,   setToast]   = useState({ msg: '', type: '' as ToastType, show: false });

  // Sign-in fields
  const [lEmail, setLEmail, setLEmailErr, setLEmailOk, clearLEmail] = useField();
  const [lPw,    setLPw,    setLPwErr,    setLPwOk,    clearLPw]    = useField();
  const [lRemember, setLRemember] = useState(false);
  const [lPwShow,   setLPwShow]   = useState(false);
  const [lLoading,  setLLoading]  = useState(false);

  // Forgot fields
  const [fEmail,   setFEmail,   setFEmailErr, setFEmailOk] = useField();
  const [fLoading,  setFLoading]  = useState(false);
  const [fSentTo,   setFSentTo]   = useState('');
  const [fSuccess,  setFSuccess]  = useState(false);
  const [countdown, setCountdown] = useState('15:00');

  /* BG Canvas */
  useEffect(() => {
    const cvs = canvasRef.current; if (!cvs) return;
    const cx = cvs.getContext('2d')!;
    interface C { x:number;y:number;w:number;h:number;up:boolean;speed:number;phase:number;wick:number }
    interface L { pts:{x:number;y:number}[];speed:number;phase:number;amp:number }
    let W=0,H=0,candles:C[]=[],lines:L[]=[],t=0,id=0;
    const setup=()=>{
      W=cvs.width=window.innerWidth; H=cvs.height=window.innerHeight;
      const n=Math.floor(W/50);
      candles=Array.from({length:n},(_,i)=>({x:(i/n)*W+Math.random()*40,y:H*0.3+Math.random()*H*0.5,w:10+Math.random()*8,h:20+Math.random()*60,up:Math.random()>0.4,speed:0.2+Math.random()*0.4,phase:Math.random()*Math.PI*2,wick:8+Math.random()*20}));
      const pts=Math.ceil(W/40)+2;
      lines=[0,1,2,3].map(i=>({pts:Array.from({length:pts},(_,j)=>({x:j*40,y:H*(0.2+i*0.18)+Math.random()*60})),speed:0.15+i*0.05,phase:i*1.2,amp:18+i*8}));
    };
    const draw=()=>{
      cx.clearRect(0,0,W,H); t+=0.012;
      lines.forEach((l,i)=>{cx.beginPath();l.pts.forEach((p,j)=>{const y=p.y+Math.sin(t*l.speed+j*0.3+l.phase)*l.amp;j===0?cx.moveTo(p.x,y):cx.lineTo(p.x,y)});cx.strokeStyle=i%2===0?'rgba(74,103,65,0.8)':'rgba(184,147,90,0.6)';cx.lineWidth=1;cx.stroke()});
      candles.forEach(c=>{const bob=Math.sin(t*c.speed+c.phase)*8,x=c.x,y=c.y+bob;cx.strokeStyle='rgba(28,28,28,1)';cx.lineWidth=1;cx.beginPath();cx.moveTo(x+c.w/2,y-c.wick);cx.lineTo(x+c.w/2,y+c.h+c.wick);cx.stroke();cx.fillStyle=c.up?'rgba(74,103,65,1)':'rgba(184,147,90,1)';cx.fillRect(x,y,c.w,c.h);cx.strokeRect(x,y,c.w,c.h)});
      id=requestAnimationFrame(draw);
    };
    window.addEventListener('resize',setup); setup(); draw();
    return()=>{window.removeEventListener('resize',setup);cancelAnimationFrame(id)};
  }, []);

  const showToast = useCallback((msg: string, type: ToastType='') => {
    setToast({msg,type,show:true});
    if(toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current=setTimeout(()=>setToast(t=>({...t,show:false})),3500);
  }, []);

  const switchTo = (v: View) => { setView(v); window.scrollTo({top:0,behavior:'smooth'}); };

  const startCountdown = (seconds: number) => {
    if(cdTimer.current) clearInterval(cdTimer.current);
    let s=seconds;
    cdTimer.current=setInterval(()=>{
      s--;
      if(s<=0){clearInterval(cdTimer.current!);setCountdown('Expired');return;}
      const m=Math.floor(s/60),r=s%60;
      setCountdown(`${String(m).padStart(2,'0')}:${String(r).padStart(2,'0')}`);
    },1000);
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    clearLEmail(); clearLPw();
    let valid=true;
    const email=lEmail.value.trim(), pw=lPw.value;
    if(!email){setLEmailErr('⚠ Email or phone is required.');valid=false;}
    else if(!EMAIL_RX.test(email)&&!PHONE_RX.test(email.replace('+880',''))){setLEmailErr('⚠ Enter a valid email or phone.');valid=false;}
    else setLEmailOk();
    if(!pw){setLPwErr('⚠ Password is required.');valid=false;}
    else if(pw.length<6){setLPwErr('⚠ At least 6 characters.');valid=false;}
    else setLPwOk();
    if(!valid) return;
    setLLoading(true);
    setTimeout(()=>{setLLoading(false);showToast('✓ Welcome back! Redirecting…','ok');setTimeout(()=>router.push('/dashboard'),1600);},1400);
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    const email=fEmail.value.trim();
    if(!email){setFEmailErr('⚠ Email is required.');return;}
    if(!EMAIL_RX.test(email)){setFEmailErr('⚠ Enter a valid email.');return;}
    setFEmailOk(); setFLoading(true);
    setTimeout(()=>{setFLoading(false);setFSentTo(email);setFSuccess(true);showToast('✓ Reset link sent to '+email,'ok');startCountdown(15*60);},1400);
  };

  const cls = (s:'idle'|'err'|'good') => 'fi'+(s==='err'?' fi-err':s==='good'?' fi-good':'');

  const EyeOpen  = () => (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>);
  const EyeClosed= () => (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>);

  return (
    <>
      <canvas ref={canvasRef} style={{position:'fixed',inset:0,width:'100%',height:'100%',pointerEvents:'none',zIndex:0,opacity:0.055}}/>
      <div className={`toast${toast.show?' show':''}${toast.type?' '+toast.type:''}`}>{toast.msg}</div>

      <a className="back-btn" href="/">
        <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
        Back
      </a>

      <div className="page-shell">

        {/* ── SIGN IN VIEW ── */}
        <div className={`view auth-card${view==='signin'?' active':''}`}>
          <div className="card-logo">
            <div className="logo-icon"/>
            <div className="logo-name">Vault<span>X</span></div>
          </div>
          <h1 className="card-heading">Welcome back</h1>
          <p className="card-sub">Sign in to your investment account</p>
          <form className="form-stack" onSubmit={handleSignIn} noValidate>
            <div className="fg">
              <label className="fl">Email or Phone</label>
              <input className={cls(lEmail.status)} type="text" placeholder="email@example.com or 017XXXXXXXX" autoComplete="username" value={lEmail.value} onChange={e=>setLEmail(e.target.value)}/>
              {lEmail.msg&&<div className="msg msg-err">{lEmail.msg}</div>}
            </div>
            <div className="fg">
              <label className="fl">Password</label>
              <div className="pw-wrap">
                <input className={cls(lPw.status)} type={lPwShow?'text':'password'} placeholder="Your password" autoComplete="current-password" value={lPw.value} onChange={e=>setLPw(e.target.value)}/>
                <button type="button" className="pw-eye" onClick={()=>setLPwShow(v=>!v)}>{lPwShow?<EyeClosed/>:<EyeOpen/>}</button>
              </div>
              {lPw.msg&&<div className="msg msg-err">{lPw.msg}</div>}
            </div>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:'8px'}}>
              <label className="check-row">
                <input type="checkbox" checked={lRemember} onChange={e=>setLRemember(e.target.checked)}/>
                <span className="check-label">Remember me</span>
              </label>
              <button type="button" className="switch-link" onClick={()=>switchTo('forgot')}>Forgot Password?</button>
            </div>
            <button type="submit" className="btn-primary" disabled={lLoading}><span>{lLoading?'Signing in…':'Sign In'}</span></button>
          </form>
          <div className="divider-text" style={{marginTop:'18px'}}>or</div>
          <div className="switch-row" style={{marginTop:'8px'}}>
            Don&apos;t have an account?&nbsp;
            <button className="switch-link" onClick={()=>router.push('/signup')}>Create one →</button>
          </div>
        </div>

        {/* ── FORGOT VIEW ── */}
        <div className={`view auth-card${view==='forgot'?' active':''}`}>
          <div className="card-logo">
            <div className="logo-icon"/>
            <div className="logo-name">Vault<span>X</span></div>
          </div>
          {!fSuccess&&(
            <>
              <h1 className="card-heading">Reset password</h1>
              <p className="card-sub">Enter your email and we&apos;ll send a secure reset link.</p>
              <form className="form-stack" onSubmit={handleForgot} noValidate>
                <div className="fg">
                  <label className="fl">Email Address</label>
                  <input className={cls(fEmail.status)} type="email" placeholder="you@example.com" autoComplete="email" value={fEmail.value} onChange={e=>setFEmail(e.target.value)}/>
                  {fEmail.msg&&<div className="msg msg-err">{fEmail.msg}</div>}
                </div>
                <div style={{background:'rgba(184,147,90,.05)',border:'1px solid var(--border)',borderRadius:'6px',padding:'11px 13px'}}>
                  <div style={{fontSize:'.71rem',color:'var(--text-secondary)',lineHeight:1.75,fontWeight:300}}>🔒 The reset link is valid for <strong style={{color:'var(--ink)'}}>15 minutes</strong> and can only be used once.</div>
                </div>
                <button type="submit" className="btn-primary" disabled={fLoading}><span>{fLoading?'Sending…':'Send Reset Link →'}</span></button>
              </form>
            </>
          )}
          {fSuccess&&(
            <div className="success-state show">
              <div className="success-icon">✉️</div>
              <div className="success-title">Check your inbox</div>
              <p className="success-body">We&apos;ve sent a secure reset link to <strong style={{color:'var(--gold)'}}>{fSentTo}</strong>.<br/>Check spam if it doesn&apos;t appear.</p>
              <div style={{background:'rgba(74,103,65,.06)',border:'1px solid rgba(74,103,65,.18)',borderRadius:'8px',padding:'13px 16px',width:'100%',textAlign:'center'}}>
                <div style={{fontSize:'.68rem',letterSpacing:'.1em',textTransform:'uppercase',color:'var(--sage)',marginBottom:'2px'}}>Link expires in</div>
                <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:'1.8rem',fontWeight:400,color:'var(--ink)'}}>{countdown}</div>
              </div>
              <button className="btn-primary" style={{marginTop:'4px'}} onClick={()=>{startCountdown(15*60);showToast('✓ Link resent!','ok');}}><span>Resend Link</span></button>
            </div>
          )}
          <div className="switch-row" style={{marginTop:'18px'}}>
            <button className="switch-link" onClick={()=>switchTo('signin')} style={{display:'inline-flex',alignItems:'center',gap:'5px'}}>← Back to Sign In</button>
          </div>
        </div>

      </div>
      <div className="page-caption">© 2025 VaultX · All rights reserved</div>

      <style jsx global>{`
        :root{--ink:#1c1c1c;--cream:#f6f1e9;--parchment:#ede7da;--gold:#b8935a;--gold-l:#d4aa72;--gold-d:#9a7a47;--sage:#4a6741;--sage-l:#6a8c60;--charcoal:#2e2e2e;--surface:#faf7f2;--border:rgba(184,147,90,0.2);--text-secondary:#6b6459;--radius:4px;}
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth;height:100%}
        body{font-family:'DM Sans',sans-serif;background:var(--cream);color:var(--ink);min-height:100svh;overflow-x:hidden;-webkit-font-smoothing:antialiased}
        body::before{content:'';position:fixed;inset:0;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.022'/%3E%3C/svg%3E");pointer-events:none;z-index:1;opacity:.42}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:var(--parchment)}::-webkit-scrollbar-thumb{background:var(--gold);border-radius:10px}
      `}</style>

      <style jsx>{`
        .page-shell{position:relative;z-index:2;min-height:100svh;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:20px 16px 40px}
        @media(min-width:640px){.page-shell{justify-content:center;padding:40px 20px}}
        .back-btn{position:fixed;top:20px;left:20px;z-index:100;display:flex;align-items:center;gap:7px;background:rgba(246,241,233,0.9);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid var(--border);border-radius:100px;padding:8px 16px 8px 12px;font-size:.74rem;letter-spacing:.08em;text-transform:uppercase;color:var(--charcoal);cursor:pointer;text-decoration:none;transition:all .22s;box-shadow:0 2px 12px rgba(28,28,28,.06)}
        .back-btn svg{width:14px;height:14px;stroke:var(--gold);stroke-width:2;fill:none;flex-shrink:0}
        .back-btn:hover{border-color:var(--gold);color:var(--gold)}
        .auth-card{background:rgba(250,247,242,0.92);backdrop-filter:blur(28px);-webkit-backdrop-filter:blur(28px);border:1px solid var(--border);border-radius:16px;width:100%;max-width:460px;padding:36px 28px 32px;box-shadow:0 4px 32px rgba(184,147,90,.07),0 1px 0 rgba(255,255,255,.8) inset;position:relative;margin-top:60px}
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
        .fi-err{border-color:var(--error,#9b3a3a)!important;box-shadow:0 0 0 3px rgba(155,58,58,.06)!important}
        .fi-good{border-color:var(--sage)!important;box-shadow:0 0 0 3px rgba(74,103,65,.06)!important}
        .pw-wrap{position:relative}
        .pw-wrap .fi{padding-right:40px}
        .pw-eye{position:absolute;right:12px;top:50%;transform:translateY(-50%);cursor:pointer;color:var(--text-secondary);transition:color .2s;background:none;border:none;padding:2px;display:flex;align-items:center}
        .pw-eye:hover{color:var(--gold)}
        .msg{font-size:.71rem;letter-spacing:.03em;margin-top:2px;min-height:16px}
        .msg-err{color:#9b3a3a}
        .msg-ok{color:var(--sage)}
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
        .switch-row{text-align:center;margin-top:20px;font-size:.78rem;color:var(--text-secondary)}
        .switch-link{color:var(--gold);text-decoration:none;font-weight:500;cursor:pointer;transition:color .2s;border:none;background:none;font-family:'DM Sans',sans-serif;font-size:.78rem;padding:0;letter-spacing:0}
        .switch-link:hover{color:var(--gold-d);text-decoration:underline;text-underline-offset:2px}
        .divider-text{display:flex;align-items:center;gap:12px;margin:4px 0;color:var(--text-secondary);font-size:.72rem}
        .divider-text::before,.divider-text::after{content:'';flex:1;height:1px;background:var(--border)}
        .success-state{display:flex;flex-direction:column;align-items:center;text-align:center;padding:10px 0 4px;gap:14px}
        .success-icon{width:56px;height:56px;border-radius:50%;background:rgba(74,103,65,.1);border:1px solid rgba(74,103,65,.25);display:flex;align-items:center;justify-content:center;font-size:1.4rem}
        .success-title{font-family:'Cormorant Garamond',serif;font-size:1.5rem;font-weight:400;color:var(--ink)}
        .success-body{font-size:.8rem;color:var(--text-secondary);font-weight:300;line-height:1.75;max-width:300px}
        .view{display:none;animation:fadeView .35s ease both}
        .view.active{display:block}
        @keyframes fadeView{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
        .toast{position:fixed;top:20px;left:50%;transform:translateX(-50%) translateY(-90px);background:rgba(28,28,28,.97);border:1px solid rgba(184,147,90,.3);border-radius:10px;padding:11px 24px;z-index:9000;color:var(--gold);font-size:.76rem;letter-spacing:.06em;box-shadow:0 8px 28px rgba(0,0,0,.15);transition:transform .4s cubic-bezier(.16,1,.3,1);white-space:nowrap;pointer-events:none}
        .toast.show{transform:translateX(-50%) translateY(0)}
        .toast.ok{border-color:rgba(74,103,65,.4);color:var(--sage-l,#6a8c60)}
        .toast.err{border-color:rgba(155,58,58,.4);color:#c97070}
        .page-caption{position:fixed;bottom:16px;left:0;right:0;text-align:center;z-index:2;font-size:.65rem;letter-spacing:.08em;color:rgba(107,100,89,.45);pointer-events:none}
      `}</style>
    </>
  );
}