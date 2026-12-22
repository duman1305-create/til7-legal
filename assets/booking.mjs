// Mirrors the audited v6/v8 SQL. Values are snapshots; the checked RPC validates them atomically.
export function teacherPrice(teacher){
 const v=teacher.price25;
 if(v===null||v===undefined||v===''||!Number.isFinite(Number(v))||Number(v)<0)throw new Error('unsupported_pricing');
 return Number(v);
}
export function creditBatches(value={}){
 return (value.batches||[]).map(b=>({...b,left:Number(b.credits_left),total:Number(b.credits_total),expiresAt:Date.parse(b.expires_at),isTrial:!!b.is_trial}));
}
export function bookingQuote({teacher,startsAt,units,batches=[],wallet=0,slots=[],now=Date.now()}){
 if(![1,2].includes(units)||!Number.isFinite(startsAt)||startsAt<=now)throw new Error('slot_unavailable');
 const eligible=batches.filter(b=>b.status==='active'&&b.left>0&&b.expiresAt>startsAt&&(!b.isTrial||(units===1&&teacher.trialOk)));
 const usable=eligible.reduce((n,b)=>n+b.left,0);
 const mode=usable>=units?'credits':'wallet';
 const price=Math.round(teacherPrice(teacher)*units*100)/100;
 const available=slots.includes(startsAt)&&(units===1||slots.includes(startsAt+30*60000));
 return {units,minutes:units===2?50:25,mode,price,usable,available,short:mode==='wallet'&&Number(wallet)<price};
}
export function bookingRequest(teacher,startsAt,quote,requestId){
 if(!quote.available)throw new Error('slot_unavailable');
 if(quote.short)throw new Error('insufficient_balance');
 if(!/^[0-9a-f-]{36}$/i.test(requestId||''))throw new Error('invalid_request');
 return {p_request:requestId,p_teacher:teacher.id,p_starts:new Date(startsAt).toISOString(),p_units:quote.units,p_expected:quote.price,p_pay_mode:quote.mode};
}
export function cancellationInfo(lesson,settings,now=Date.now()){
 const minutes=lesson.pay_mode==='credits'&&lesson.is_trial?Number(settings.trial_free_cancel_minutes):Number(settings.free_cancel_hours)*60;
 return {minutes,late:lesson.my_role==='student'&&Date.parse(lesson.starts_at)-now<minutes*60000};
}
export function activeCredits(batches,now=Date.now()){
 return batches.filter(b=>b.status==='active'&&b.left>0&&b.expiresAt>now).reduce((n,b)=>n+b.left,0);
}
export function isWebContract(value){return value?.version===1&&value.pricing==='teacher_price25'&&value.booking==='book_lesson_checked';}
