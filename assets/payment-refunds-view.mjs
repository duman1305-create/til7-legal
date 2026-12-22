// Student's own refunds on the payment page (read-only; refunds are handled by operations).
const LABELS={reviewing:['审核中','Under review'],processing:['退款处理中（金额已冻结）','Processing (amount on hold)'],succeeded:['已退回原支付账户','Refunded to the original account'],failed:['退款未成功，金额已退回学习金','Not refunded; amount returned to credit'],rejected:['未通过，金额已退回学习金','Declined; amount returned to credit']};
const PROV={alipay:['支付宝','Alipay'],wechatpay:['微信支付','WeChat Pay']};
export function paymentRefundsView({state:s,esc,zh=true}){
 const tx=(a,b)=>zh?a:b;let h='<section class="panel portal-card" aria-label="'+tx('我的退款','My refunds')+'"><h2>'+tx('我的退款','My refunds')+'</h2><p class="muted">'+tx('退款由平台运营发起并复核，只退该笔充值中尚未使用的学习金。','Refunds are issued and reviewed by the platform and cover unused credit from that top-up only.')+'</p>';
 if(!s||s.loading)h+='<p role="status">'+tx('正在读取…','Loading…')+'</p>';
 else if(s.error)h+='<p class="err" role="alert">'+tx('退款记录暂时无法读取，请稍后刷新。','Refunds are unavailable right now; refresh later.')+'</p>';
 else if(!(s.items||[]).length)h+='<p>'+tx('暂无退款记录。','No refunds.')+'</p>';
 else h+='<ul class="refund-list">'+s.items.map(r=>'<li>¥'+(r.amount_minor/100).toFixed(2)+' · '+esc(tx(...(PROV[r.provider]||[r.provider,r.provider])))+' · <strong>'+esc(tx(...(LABELS[r.status]||[r.status,r.status])))+'</strong><br><small class="muted">'+esc(String(r.requested_at).slice(0,10))+'</small></li>').join('')+'</ul>';
 return h+'<button class="btn ghost sm" data-act="payment-refunds-reload"'+(s?.loading?' disabled':'')+'>'+tx('刷新退款记录','Refresh refunds')+'</button></section>';
}
