// Alipay / WeChat Pay checkout panel for the Web payment page (isolated; shown only when PAYMENT_CHECKOUT is on).
import {encodeQr,qrSvgPath} from './qrCode.mjs';
const names={alipay:['支付宝','Alipay'],wechatpay:['微信支付','WeChat Pay']};
export function paymentCheckoutView({state:s,providers=[],esc,zh=true,amount='100',note=''}){
 const tx=(a,b)=>zh?a:b,name=p=>tx(...names[p]);
 const btn=(act,label,disabled=false,extra='')=>'<button class="btn" data-act="payment-checkout-'+act+'"'+(disabled?' disabled':'')+extra+'>'+label+'</button>';
 const labels={pending:tx('等待付款','Waiting for payment'),expired:tx('已过期，未入账','Expired, not credited'),failed:tx('未成功，未入账','Failed, not credited'),closed:tx('已关闭，未入账','Closed, not credited'),credited:tx('已入账','Credited')};
 let body='<h2>'+tx('扫码充值','Top up by QR code')+'</h2><p>'+tx('当前为隔离测试环境，不会扣真实款项。入账以平台核对结果为准。','Isolated test environment; no real charges. Credit is confirmed by the platform.')+'</p>';
 if(!s)return '<section class="panel portal-card" aria-label="'+tx('扫码充值','Top up by QR code')+'">'+body+'<p class="muted">'+tx('扫码充值暂不可用。','QR top-up is unavailable.')+'</p></section>';
 if(s.phase==='idle'){
  body+='<label for="payment-checkout-amount">'+tx('充值金额（元）','Amount (CNY)')+'</label><input id="payment-checkout-amount" data-portal-field="payment-checkout-amount" inputmode="decimal" maxlength="10" value="'+esc(amount)+'"'+(s.busy?' disabled':'')+'>';
  body+='<div class="payment-checkout-providers" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:12px">'+providers.map(p=>btn('start',tx('用','Pay with ')+name(p)+tx('付款',''),s.busy,' data-provider="'+esc(p)+'"')).join(' ')+'</div>';
 }else{
  body+='<p>'+esc(s.provider?name(s.provider):'')+' · ¥'+((s.amount_minor||0)/100).toFixed(2)+'</p>';
  if(s.phase==='waiting'&&s.code){
   const q=qrSvgPath(encodeQr(s.code));
   body+='<figure class="payment-qr"><svg role="img" aria-label="'+tx('付款二维码','Payment QR code')+'" viewBox="0 0 '+q.size+' '+q.size+'" shape-rendering="crispEdges" style="display:block;background:#fff;width:232px;max-width:100%;height:auto;aspect-ratio:1/1"><path fill="#000" d="'+q.d+'"/></svg>';
   body+='<figcaption>'+tx('请用'+name(s.provider)+'扫码付款','Scan with '+name(s.provider)+' to pay')+(s.expires_at?' · '+tx('有效期至 ','Valid until ')+esc(new Date(s.expires_at).toLocaleString(zh?'zh-CN':'en-US',{timeZone:'Asia/Shanghai',hour12:false}))+tx('（北京时间）',' (Beijing time)'):'')+'</figcaption></figure>';
   if(s.provider==='alipay')body+='<p><a class="btn ghost sm" href="'+esc(s.code)+'" target="_blank" rel="noopener noreferrer">'+tx('在支付宝中打开','Open in Alipay')+'</a></p>';
   body+='<p role="status">'+tx('付款后此处会自动更新，也可手动刷新。','This updates automatically after payment; you can also refresh.')+'</p>'+btn('refresh',tx('刷新付款状态','Refresh status'),s.busy);
  }
  if(s.phase==='finished'&&s.intent)body+='<p role="status"><strong>'+esc(labels[s.intent.status]||'')+'</strong></p>'+(s.intent.status==='credited'?'<p>'+tx('学习金已记入账户，可在支付历史中核对。','Learning credit added. Verify it in payment history.')+'</p>':'<p>'+tx('本次没有入账。如已付款请联系客服并提供支付记录。','Nothing was credited. If you paid, contact support with the payment record.')+'</p>');
  if(s.phase==='unknown'){
   body+='<p class="err" role="alert">'+(s.error==='not_authenticated'?tx('登录状态已变化，请重新登录后点“重试原请求”。','Your sign-in changed. Sign in again, then retry the original request.'):tx('结果暂未确认。请勿另开新订单，点“重试原请求”会沿用同一编号，不会重复收款。','Result unconfirmed. Do not start a new order; retrying reuses the same request and will not charge twice.'))+'</p>';
   body+=btn('retry',tx('重试原请求','Retry original request'),s.busy)+btn('refresh',tx('查询付款状态','Check status'),s.busy);
  }else if(s.error==='payment_result_unknown')body+='<p class="err" role="alert">'+tx('状态暂时无法刷新，稍后会自动重试。','Status could not be refreshed; retrying automatically.')+'</p>';
  if(s.request_id)body+='<p class="muted">'+tx('请求编号 ','Request ')+esc(s.request_id)+'</p>';
  if(s.phase!=='starting')body+=btn('reset',s.phase==='finished'?tx('完成','Done'):tx('离开本次付款','Leave this payment'),s.busy)+(s.phase==='waiting'?'<p class="muted">'+tx('离开后原订单仍保留在支付历史中；如已扫码付款，入账不受影响。','The order stays in payment history; a completed payment is still credited.')+'</p>':'');
 }
 if(s.error==='payment_amount_invalid')body+='<p class="err" role="alert">'+tx('请填写有效金额，最多两位小数。','Enter a valid amount with at most two decimal places.')+'</p>';
 if(note)body+='<p class="err" role="alert">'+esc(note)+'</p>';
 if(s.busy)body+='<p role="status">'+tx('正在处理…','Working…')+'</p>';
 return '<section class="panel portal-card" aria-label="'+tx('扫码充值','Top up by QR code')+'">'+body+'</section>';
}
