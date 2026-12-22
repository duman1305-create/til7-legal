// Generated from teacherIncomePresentation.ts. Do not edit independently.
export const incomeTitles = { earnings: ['课酬账本', 'Earnings ledger'], payouts: ['已登记结算', 'Recorded payouts'], lessons: ['课程课酬记录', 'Lesson earnings records'] };
const words = { recorded: ['已记账', 'Recorded'], lesson: ['课程原课酬', 'Original lesson payout'], lesson_earning: ['课程课酬入账', 'Lesson earnings entry'], earning: ['课程课酬入账', 'Lesson earnings entry'], payout: ['人工结算登记', 'Manual payout entry'], completed: ['已记录完课', 'Recorded completed'], cancelled_late: ['学生迟取消', 'Student late cancellation'] };
export const incomeWord = (v, zh = true) => words[v]?.[zh ? 0 : 1] ?? v;
export const incomeHeading = (_s, r, zh = true) => r.label || incomeWord(r.kind, zh);
export const incomeDisclaimer = (zh = true) => zh ? '这里查询本人内部课酬和结算登记，不是银行到账、可提现余额或税务凭证；未结算/争议冻结课程在独立入口核对；尚未开放提现。三类记录不相加，当前课酬标准不会替换历史金额。' : 'These are your internal earnings and payout entries, not bank receipt, withdrawable balance or tax evidence. Check unsettled/disputed courses separately; withdrawals remain unavailable. Do not add the three sources together; current rates never replace historical amounts.';
export function incomeDetailLines(d, zh = true) {
    if (!d.found)
        return [[zh ? '查询结果' : 'Result', zh ? '当前未找到该记录，请返回列表重新查询。' : 'Record not found. Return to the list and read again.']];
    const r = d.record, v = d.data, lines = [[zh ? '来源' : 'Source', incomeTitles[d.source][zh ? 0 : 1]], [zh ? '原记录编号' : 'Original record ID', d.id], [zh ? '原记录创建时间（UTC）' : 'Original creation (UTC)', r.created_at], [zh ? '原记账金额（CNY）' : 'Original recorded amount (CNY)', r.amount], [zh ? '当前记录状态' : 'Current recorded status', incomeWord(r.status, zh)]];
    if (d.source !== 'lessons')
        lines.push([zh ? '确切关联课程' : 'Exact linked lesson', v.booking_id ?? (zh ? '无可读取关联；不按备注或时间猜测结算配对' : 'No readable exact link; notes and times do not infer payout pairing')]);
    else {
        lines.push([zh ? '学生当前显示姓名' : 'Student current display name', v.student_name ?? '—'], [zh ? '当前上课时间（UTC）' : 'Current lesson time (UTC)', v.starts_at], [zh ? '时长（分钟）' : 'Duration (minutes)', String(v.duration_min)], [zh ? '课程类型' : 'Lesson type', zh ? (v.is_trial ? '体验课' : '正式课') : (v.is_trial ? 'Trial' : 'Standard')], [zh ? '内部结算记录时间（UTC）' : 'Internal settlement time (UTC)', v.settled_at ?? (zh ? '尚无结算时间记录' : 'No recorded settlement time')]);
        for (const e of v.earnings_events)
            lines.push([zh ? '确切课程课酬流水' : 'Exact lesson earnings entry', e.id + ' · CNY ' + e.amount + ' · ' + incomeWord(e.kind, zh) + ' · ' + e.created_at]);
        if (!v.earnings_events.length)
            lines.push([zh ? '课酬流水' : 'Earnings entries', zh ? '未找到确切关联记录；不据此补账。' : 'No exact linked entry; no balance is adjusted.']);
    }
    return lines;
}
export const courseIncomeNotice = (zh = true) => zh ? '本页只查询这节原课程及确切关联课酬流水；不会完成课程、补账或发起结算。' : 'This page reads only this original lesson and its exact earnings entries; it does not complete lessons, adjust balances or initiate payouts.';
export const courseIncomeMissing = (zh = true, source = 'lessons') => source !== 'lessons' ? (zh ? '当前未找到这条关联课酬流水；请重新核对原课程，不会据此补账。' : 'The linked earnings entry was not found. Read the original lesson again; no balance is adjusted.') : zh ? '当前无可读取的本课课酬记录。仅已完课或迟取消课程进入此记录；这不代表零收入、未付款或银行到账，请返回原课程核对状态。' : 'No readable earnings record for this lesson. Only completed or late-cancelled lessons enter this record; this does not mean zero earnings, unpaid booking or bank receipt. Check the original lesson status.';
