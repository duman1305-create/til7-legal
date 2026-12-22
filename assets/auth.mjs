// Supabase v2.45.4 client-only email/password flow. No tokens or passwords logged.
export function authRedirect(href) {
 const u=new URL(href);if(u.protocol!=='https:'&&!(['localhost','127.0.0.1','[::1]'].includes(u.hostname)&&u.protocol==='http:'))throw new Error('unsafe_redirect');
 return u.origin+u.pathname;
}
export function authCallback(href){
 const u=new URL(href),p=new URLSearchParams(u.hash.slice(1));
 const hasTokens=p.has('access_token')||p.has('refresh_token');
 return {present:hasTokens||p.has('error')||p.has('error_code'),recovery:hasTokens&&p.get('type')==='recovery',error:p.has('error')||p.has('error_code')};
}
export function clearAuthCallback(href){const u=new URL(href);if(authCallback(href).present)u.hash='';return u.href;}
export function authError(error){
 const c=String(error?.code||''),m=String(error?.message||'').toLowerCase();
 if(c==='email_not_confirmed'||m.includes('email not confirmed'))return 'auth_unconfirmed';
 if(c==='invalid_credentials'||m.includes('invalid login credentials'))return 'auth_credentials';
 if(error?.status===429||/rate_limit|over_email_send_rate_limit/.test(c))return 'auth_rate_limit';
 if(/session_not_found|refresh_token_not_found|refresh_token_already_used|bad_jwt/.test(c)||error?.status===401)return 'auth_session_expired';
 if(c==='otp_expired'||/token has expired|invalid.*otp|otp.*invalid/.test(m))return 'auth_code_invalid';
 if(c==='sms_send_failed'||/sms/.test(m))return 'auth_sms_failed';
 if(c==='same_password')return 'auth_same_password';
 if(c==='weak_password')return 'auth_weak_password';
 return 'auth_failed';
}
// Phone sign-in (same rules as the App: mainland China numbers, SMS one-time code).
export const normLocal=d=>{d=String(d||'').replace(/\D/g,'');return d.length===13&&d.startsWith('86')?d.slice(2):d;};
export const validPhone=d=>/^1[3-9]\d{9}$/.test(normLocal(d));
export const fullPhone=d=>'+86'+normLocal(d);
export const maskPhone=p=>String(p).replace(/^\+86(\d{3})\d{4}(\d{4})$/,'+86 $1****$2');
// Field that a validation code refers to, so the error can be tied to it (aria-invalid/aria-describedby) and focused.
export const authErrorField=code=>({auth_phone_invalid:'au_phone',auth_code_invalid:'au_code',auth_email_invalid:'au_email',profile_name_required:'au_name',auth_weak_password:'au_pass',auth_password_required:'au_pass',auth_password_mismatch:'au_confirm'})[code]||'';
export function validateAuth(mode,{email='',password='',confirm='',name=''}={}){
 if(mode==='login'||mode==='signup')return validPhone(email)?'':'auth_phone_invalid';
 if(mode==='code')return /^\d{6}$/.test(String(password).trim())?'':'auth_code_invalid';
 if(mode!=='password'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))return 'auth_email_invalid';
 if(mode==='signup'&&(!name.trim()||name.trim().length>80))return 'profile_name_required';
 if(['signup','password'].includes(mode)&&password.length<8)return 'auth_weak_password';
 if(mode==='login'&&!password)return 'auth_password_required';
 if(mode==='password'&&password!==confirm)return 'auth_password_mismatch';
 return '';
}
export function createAuthActions(auth,{href,preview=false,now=()=>Date.now()}={}){
 const sent=new Map();
 return async function run(mode,input){
  const invalid=validateAuth(mode,input);if(invalid)throw Object.assign(new Error(invalid),{ui:invalid});
  if(preview)throw Object.assign(new Error('preview_read_only'),{ui:'preview_blocked'});
  const email=input.email?.trim(),redirect=authRedirect(href);
  if(mode==='login'||mode==='signup'||mode==='code'){
   const phone=mode==='code'?input.phone:fullPhone(email),k='sms:'+phone;
   if(mode!=='code'&&sent.has(k)&&now()-sent.get(k)<60000)throw Object.assign(new Error('cooldown'),{ui:'auth_rate_limit'});
   const r=mode==='code'?await auth.verifyOtp({phone,token:String(input.password).trim(),type:'sms'}):await auth.signInWithOtp({phone});
   if(r.error)throw r.error;if(mode!=='code')sent.set(k,now());return {...r.data,phone};
  }
  const mail=['reset','resend'].includes(mode),key=mode+':'+email;
  if(mail&&sent.has(key)&&now()-sent.get(key)<60000)throw Object.assign(new Error('cooldown'),{ui:'auth_rate_limit'});
  let r;
  if(mode==='login')r=await auth.signInWithPassword({email,password:input.password});
  else if(mode==='signup')r=await auth.signUp({email,password:input.password,options:{emailRedirectTo:redirect,data:{display_name:input.name.trim()}}});
  else if(mode==='reset')r=await auth.resetPasswordForEmail(email,{redirectTo:redirect});
  else if(mode==='resend')r=await auth.resend({type:'signup',email,options:{emailRedirectTo:redirect}});
  else if(mode==='password')r=await auth.updateUser({password:input.password});
  else throw new Error('unknown_auth_action');
  if(r.error)throw r.error;if(mail)sent.set(key,now());return r.data;
 };
}
export function createAuthViews({t,esc}){
 return m=>{
  if(['login','signup','code'].includes(m.mode)){
   const code=m.mode==='code',dis=m.busy?' disabled':'',inv=id=>m.err&&m.errField===id?' aria-invalid="true" aria-describedby="au_err"':'';
   return '<h2 id="mt">'+t('auth_phone_title')+'</h2><p class="muted">'+t(code?'auth_code_intro':'auth_phone_intro',{phone:esc(maskPhone(m.phone||''))})+'</p>'+
    (code?'<div class="field"><label for="au_code">'+t('auth_code_label')+'</label><input id="au_code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 位数字"'+inv('au_code')+dis+'></div>'
     :'<div class="field"><label for="au_phone">'+t('auth_phone_label')+'</label><div class="phone-row"><span class="phone-cc" aria-hidden="true">+86</span><input id="au_phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="13" placeholder="'+t('auth_phone_placeholder')+'" value="'+esc(m.fields?.au_phone?.value||'')+'"'+inv('au_phone')+dis+'></div></div><p class="note">'+t('auth_phone_terms')+'</p>')+
    (m.err?'<p class="err" id="au_err" role="alert" tabindex="-1">'+esc(m.err)+'</p>':'')+(m.info?'<p class="ok-t" role="status">'+esc(m.info)+'</p>':'')+
    '<div class="acts">'+(code?'<button class="btn ghost" data-act="auth-mode" data-mode="login"'+dis+'>'+t('auth_change_phone')+'</button>':'<button class="btn ghost" data-act="close"'+dis+'>'+t('m_cancel')+'</button>')+'<button class="btn" data-primary data-act="auth-go"'+dis+'>'+t(code?'auth_login':'auth_send_code')+'</button></div>';
  }
  const mode=m.mode,su=mode==='signup',pw=mode==='password',mail=['reset','resend'].includes(mode);
  const field=(id,label,type,auto)=>'<div class="field"><label for="'+id+'">'+t(label)+'</label><input id="'+id+'" type="'+type+'" autocomplete="'+auto+'"'+(m.err&&m.errField===id?' aria-invalid="true" aria-describedby="au_err"':'')+(m.busy?' disabled':'')+'></div>';
  return '<h2 id="mt">'+t({login:'auth_t_login',signup:'auth_t_signup',reset:'auth_reset_title',resend:'auth_resend_title',password:'auth_password_title'}[mode])+'</h2>'+
   (pw?'<p class="muted">'+t('auth_password_intro')+'</p>':'')+
   (su?field('au_name','f_name','text','nickname'):'')+(!pw?field('au_email','f_email','email','email'):'')+
   (!mail?field('au_pass',mode==='login'?'auth_password_label':'f_pass','password',su||pw?'new-password':'current-password'):'')+(pw?field('au_confirm','auth_password_confirm','password','new-password'):'')+
   (m.err?'<p class="err" id="au_err" role="alert" tabindex="-1">'+esc(m.err)+'</p>':'')+(m.info?'<p class="ok-t" role="status">'+esc(m.info)+'</p>':'')+
   (!pw?'<div class="auth-links">'+(mode==='login'?'<button class="back" data-act="auth-mode" data-mode="reset">'+t('auth_forgot')+'</button><button class="back" data-act="auth-mode" data-mode="resend">'+t('auth_resend_link')+'</button>':'')+'</div>':'')+
   '<div class="acts"><button class="btn ghost" data-act="'+(pw?'close':'auth-mode')+'" data-mode="'+(mode==='login'?'signup':'login')+'"'+(m.busy?' disabled':'')+'>'+t(pw?'m_cancel':mode==='login'?'auth_to_signup':'auth_to_login')+'</button><button class="btn" data-primary data-act="auth-go"'+(m.busy?' disabled':'')+'>'+t({login:'auth_login',signup:'auth_signup',reset:'auth_send_reset',resend:'auth_send_confirm',password:'auth_save_password'}[mode])+'</button></div>';
 };
}
