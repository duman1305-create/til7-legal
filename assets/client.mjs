import { configIssue } from './core.mjs';
export async function createSiteClient(config) {
  if(configIssue(config)) return {client:null,issue:'configuration'};
  try {
    if(!window.supabase) await new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const timer=setTimeout(()=>{script.remove();reject(new Error('sdk_timeout'));},12000);
      script.src='assets/vendor/supabase-2.45.4/supabase.js';
      script.onload=()=>{clearTimeout(timer);resolve();};
      script.onerror=()=>{clearTimeout(timer);script.remove();reject(new Error('sdk_load'));};
      document.head.appendChild(script);
    });
    return {client:window.supabase.createClient(config.SUPABASE_URL,config.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit'}}),issue:null};
  } catch { return {client:null,issue:'network'}; }
}
