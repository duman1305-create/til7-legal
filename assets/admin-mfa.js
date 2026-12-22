// Two-step verification gate and role-based tabs for admin.html (migration 113). Classic script; also testable.
(function(root){
 'use strict';
 const ROLE_TABS={refunds:'finance',materials:'reviewer',disputes:'support'};
 // access: result of my_staff_access, or null when migration 113 is not installed (legacy: no gate, all tabs).
 function needsMfa(access){return !!access&&access.staff===true&&access.require_mfa===true&&access.aal!=='aal2';}
 function tabAllowed(access,tab){if(!access||!ROLE_TABS[tab])return true;const r=access.roles||[];return r.includes('admin')||r.includes(ROLE_TABS[tab]);}
 function view(m,{esc}){
  m=m||{};let h='<div class="login" role="region" aria-label="二次验证"><h1>二次验证</h1><p class="muted">管理后台必须完成二次验证（身份验证器App中的6位动态码）后才能使用。</p>';
  if(m.enroll){h+='<p>第一次使用：用身份验证器App（如 Google Authenticator、Microsoft Authenticator 或 腾讯身份验证器）扫描下方二维码，或手动输入密钥，然后填写App显示的6位码。</p>';
   if(m.enroll.qr)h+='<img alt="二次验证二维码" src="'+esc(m.enroll.qr)+'" width="200" height="200" style="background:#fff">';
   if(m.enroll.secret)h+='<p class="muted small">密钥：<code>'+esc(m.enroll.secret)+'</code></p>';}
  h+='<label for="mfa-code">6位动态码</label><input id="mfa-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}"> <button class="btn" data-act="mfa-verify"'+(m.busy?' disabled':'')+'>验证</button> <button class="btn ghost" data-act="logout">退出</button>';
  if(m.error)h+='<p class="err" role="alert" id="mfa-err">'+esc(m.error)+'</p>';
  return h+'</div>';
 }
 // auth: supabase-js auth client (auth.mfa API). Returns {factorId, enroll?} to show, or throws.
 async function prepare(auth){
  const f=await auth.mfa.listFactors();if(f.error)throw f.error;const verified=(f.data&&f.data.totp||[]).find(x=>x.status==='verified');
  if(verified)return {factorId:verified.id,enroll:null};
  // A previous enrolment that was never confirmed (closed page, wrong code) blocks a new one with the same name.
  // Unverified TOTP factors cannot be used to sign in, so remove them and start a fresh enrolment.
  for(const x of (f.data&&f.data.all||[]))if(x.factor_type==='totp'&&x.status!=='verified'){const u=await auth.mfa.unenroll({factorId:x.id});if(u.error)throw u.error;}
  // Some servers keep a half-finished factor that listFactors does not return; a unique name avoids mfa_factor_name_conflict.
  const e=await auth.mfa.enroll({factorType:'totp',friendlyName:'til7-admin-'+Date.now().toString(36)});if(e.error)throw e.error;
  return {factorId:e.data.id,enroll:{qr:e.data.totp&&e.data.totp.qr_code,secret:e.data.totp&&e.data.totp.secret}};
 }
 async function verify(auth,factorId,code){
  if(!/^\d{6}$/.test(String(code||'')))throw Error('mfa_code_format');
  const r=await auth.mfa.challengeAndVerify({factorId,code:String(code)});if(r.error)throw r.error;return true;
 }
 function error(e){const m=String((e&&e.message)||e||'');return m.includes('mfa_code_format')?'请输入6位数字动态码':/invalid|code/i.test(m)?'动态码不正确或已过期，请重试':'二次验证暂时无法完成，请稍后重试';}
 root.TIL7AdminMfa={needsMfa,tabAllowed,view,prepare,verify,error,ROLE_TABS};
})(typeof window!=='undefined'?window:globalThis);
