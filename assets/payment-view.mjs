import {paymentSupportSummary} from './paymentRecovery.mjs';
export function paymentView({state:s,esc,zh=true,preview=false}){
 const tx=(a,b)=>zh?a:b;
 const btn=(act,label,disabled=false,id=null)=>'<button class="btn" data-act="portal-payment-'+act+'"'+(disabled?' disabled':'')+(id===null?'':' data-id="'+esc(id)+'"')+'>'+label+'</button>';
 const panel=body=>'<section class="panel portal-card">'+body+'</section>';
 const labels={pending:tx('待完成','Pending'),expired:tx('已过期，仍需核对','Expired; check required'),failed:tx('未成功，仍需核对','Failed; check required'),closed:tx('已关闭，仍需核对','Closed; check required'),credited:tx('已入账','Credited')};
 const r=s?.record,v=r?.intent,readonly=preview||!s?.enabled;
 let body='<p class="lead">'+tx('核对金额，查看进度，恢复中断的支付记录。','Review the amount, check progress and recover interrupted requests.')+'</p>';
 body+=panel('<p>'+tx(readonly?'在线付款尚未开通，当前不会扣款。':'当前仅支持隔离测试，不会扣真实款项。',readonly?'Online payments are not open. No charges are made.':'Isolated testing only. No real charges.')+'</p><p>'+tx('失败或过期状态仅来自隔离测试查单；未接入真实渠道失败通知、拒付冻结、争议证据包或最终冲正。本页摘要不构成付款或拒付证据。','Failure or expiry states reflect isolated test lookups only. Real-provider failure notices, chargeback freezes, dispute evidence and final reversals are not connected. This page summary is not payment or chargeback evidence.')+'</p>');
 if(preview)body+='<p class="muted">'+tx('只读预览：不会创建请求或查询真实支付。','Read-only preview: no requests or real payment queries.')+'</p>';
 if(s?.error){
  const messages={
   payment_restore_storage_pending:tx('已找到服务端原记录，但本地保存失败。请重新核对保存，暂不能新建或收起。','Original record found, but local saving failed. Review recovery again.'),
   payment_storage_pending:tx('已确认入账，但记录保存失败。请再次查单保存，暂时不能收起记录。','Credit verified, but saving failed. Check again before closing.'),
   payment_amount_invalid:tx('请填写有效金额，最多两位小数。','Enter a valid amount with at most two decimal places.'),
   payment_retry_expired:tx('核对已失效，请重新查原记录后再核对重试。','Review expired. Check the original request before reviewing again.')
  };
  body+='<p class="err" role="alert">'+(messages[s.error]||tx('结果暂未确认。保留原记录，稍后查单，请勿重复发起或清除浏览器数据。','Result unconfirmed. Keep the original request and check again. Do not submit twice or clear browser data.'))+'</p>';
 }
 if(!readonly)body+=btn('load',tx('重新读取本次记录','Reload original record'),s.busy);
 if(r){
  let card='<h2>'+tx('本次记录','Current request')+'</h2><p>¥'+(r.amount_minor/100).toFixed(2)+'</p><p>'+esc(v?labels[v.status]:s.found===false?tx('尚未查到，原记录保留','Not found yet; original request retained'):tx('结果未确认，原记录保留','Unconfirmed; original request retained'))+'</p><p class="muted">'+esc(r.request_id)+'</p>';
  card+=btn('query',tx('查原记录','Check original request'),s.busy||readonly);
  if(v?.status==='credited')card+=btn('clear',tx('完成并收起本次记录','Finish and close this record'),s.busy||readonly||s.persisted===false);
  if(!readonly){
   if(s.canRetry)card+=btn('retry-review',tx('核对原请求重试','Review original request retry'),s.busy);
   if(s.restorePending)card+=btn('restore-review',tx('重新核对保存找回的记录','Review and save recovered record'),s.busy);
   card+=btn('support',tx('查看本地核对摘要','View local check summary'),s.busy);
  }
  body+=panel(card+'<p>'+tx('关闭页面后保留原请求。尚无记录时，才可核对并确认原请求重试；失败或过期时请联系客服核对。','The original request is retained. A missing result permits an explicit original-request retry; contact support for failed or expired records.')+'</p>');
 }else if(!readonly&&s.ready){
  body+=panel('<label for="portal-payment-amount">'+tx('充值金额（元）','Amount (CNY)')+'</label><input id="portal-payment-amount" data-portal-field="payment-amount" inputmode="decimal" maxlength="10" value="100"'+(s.busy||s.review!==null?' disabled':'')+'>'+btn('review',tx('核对金额','Review amount'),s.busy));
 }else body+=panel('<h2>'+tx('付款流程','Payment flow')+'</h2><ol><li>'+tx('核对金额','Review the amount')+'</li><li>'+tx('完成付款','Complete checkout')+'</li><li>'+tx('查询入账','Check credit status')+'</li></ol><p>'+tx('实际付款方式尚未接通，支付成功以平台核对结果为准。','Checkout is not connected yet. Credit status requires platform verification.')+'</p>');
 if(!readonly&&s.ready){
  let history='<h2>'+tx('账户支付历史','Account payment history')+'</h2><p>'+tx('只查看服务端已有记录。历史为空不代表没有尚在处理的请求。','Shows existing server records. Empty history does not rule out a request still being processed.')+'</p>';
  history+=btn('history',tx(s.historyLoaded?'刷新账户支付历史':'查看账户支付历史',s.historyLoaded?'Refresh history':'View history'),s.busy);
  if(s.historyError)history+='<p class="err" role="alert">'+tx('历史暂时无法读取，已有内容保留，请稍后刷新。','History unavailable. Existing rows are retained; refresh later.')+'</p>';
  if(s.historyLoaded&&!(s.history||[]).length)history+='<p>'+tx('暂无可查询记录。','No records to display.')+'</p>';
  for(const item of s.history||[])history+='<div class="portal-card"><p>¥'+(item.amount_minor/100).toFixed(2)+' · '+esc(labels[item.intent.status])+'</p><p>'+esc(item.request_id)+'</p>'+btn('history-select',tx('查看这条记录','View this record'),s.busy,item.intent.id)+'</div>';
  if(s.historyNext)history+=btn('history-more',tx('加载更早支付记录','Load earlier records'),s.busy);
  if(s.selected)history+='<div class="portal-card"><h3>'+tx('选中原记录','Selected original record')+'</h3><p>¥'+(s.selected.amount_minor/100).toFixed(2)+' · '+esc(labels[s.selected.intent.status])+'</p><p>'+esc(s.selected.request_id)+'</p><p>'+tx('找回前再查服务端，只保存原编号到本机。已有本次记录时不会覆盖。','Recovery checks again and saves the original ID locally. Existing local requests are never overwritten.')+'</p>'+btn('restore-review',tx('核对找回这条记录','Review record recovery'),s.busy||!!r)+'</div>';
  body+=panel(history);
 }
 if(s?.review!==null&&s?.review!==undefined&&!readonly){
  const kind=s.reviewKind||'create',title=kind==='restore'?tx('核对找回原记录','Review original record recovery'):kind==='retry'?tx('核对原请求重试','Review original request retry'):tx('核对测试请求','Review test request');
  const message=kind==='restore'?tx('确认后重新查单，仅保存已有记录到本机，不创建新的支付或增加余额。已有本地记录时找回会停止。','Confirmation checks again and saves the existing record locally. No payment or balance credit is created. Existing local requests block recovery.'):kind==='retry'?tx('核对有效期一分钟。确认后再查单；仍无记录时仅提交相同编号和金额。确认后等待核对完成，结果未知需重新查单。','Review expires in one minute. Check again, then submit the same ID and amount only if missing. Wait for confirmation to finish; unknown results require another check.'):tx('仅创建测试记录，没有真实收银台，也不会增加余额。','Creates a test record only. No real checkout or balance credit.');
  const confirm=kind==='restore'?tx('确认找回原记录','Confirm record recovery'):kind==='retry'?tx('确认重试原请求','Confirm original request retry'):tx('确认创建测试记录','Confirm test request');
  const cancel=kind==='restore'?tx('取消找回','Cancel recovery'):kind==='retry'?tx('取消重试','Cancel retry'):tx('返回修改','Back to edit');
  body+='<section class="panel portal-card" role="region" aria-label="'+title+'"><h2>'+title+'</h2><p>¥'+(s.review/100).toFixed(2)+'</p>'+(kind==='create'?'':'<p>'+esc((kind==='restore'?s.selected:r).request_id)+'</p>')+'<p>'+message+'</p>'+btn('confirm',confirm,s.busy)+btn('cancel',cancel,s.busy)+'</section>';
 }
 if(s?.support&&!readonly)body+=panel('<h2>'+tx('本地核对摘要','Local check summary')+'</h2><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(paymentSupportSummary(s,zh))+'</pre><p>'+tx('摘要只保留在本页，是最近一次观察。当前结果未知时请重新查单核对。','This summary stays on this page and reflects a recent observation. Check again if the result is unknown.')+'</p>'+btn('support-close',tx('关闭摘要','Close summary'),s.busy));
 return body+(s?.busy?'<p role="status">'+tx('正在核对…','Checking…')+'</p>':'');
}
