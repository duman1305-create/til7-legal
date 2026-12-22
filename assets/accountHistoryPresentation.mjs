// Generated from accountHistoryPresentation.ts. Do not edit independently.
export const historyTitles = { wallet: ['学习金流水', 'Learning balance activity'], payments: ['原支付尝试', 'Legacy payment attempts'], packs: ['课包订单', 'Credit pack orders'], lessons: ['学生课程订单', 'Student lesson orders'] };
const words = { recorded: ['已记账', 'Recorded'], paid: ['已记录支付', 'Recorded paid'], pending: ['待处理', 'Pending'], failed: ['失败', 'Failed'], expired: ['已过期', 'Expired'], refunded: ['已记录退回', 'Recorded refunded'], confirmed: ['已预约', 'Confirmed'], completed: ['已记录完课', 'Recorded completed'], cancelled_by_student: ['学生取消', 'Student cancelled'], cancelled_late: ['迟取消', 'Late cancellation'], cancelled_by_teacher: ['老师取消', 'Tutor cancelled'], cancelled_by_admin: ['运营取消', 'Admin cancelled'], active: ['有效', 'Active'], used_up: ['已用完', 'Used up'], wallet: ['学习金', 'Learning balance'], credits: ['课时', 'Credits'], test: ['模拟测试', 'Simulated test'], redeem: ['兑换发放', 'Redeemed grant'], manual: ['人工发放', 'Manual grant'], wechat: ['微信渠道记录', 'WeChat channel record'], alipay: ['支付宝渠道记录', 'Alipay channel record'], iap: ['应用内渠道记录', 'In-app channel record'], topup: ['充值记录', 'Top-up record'], pack: ['课包记录', 'Pack record'], lesson_payment: ['课程扣学习金', 'Lesson balance debit'], refund: ['课程取消退回学习金', 'Lesson balance return'], wallet_refund: ['余额退回记账', 'Balance refund entry'] };
export const historyWord = (v, zh = true) => words[v]?.[zh ? 0 : 1] ?? v;
export const historyHeading = (s, r, zh = true) => r.label || historyWord(r.kind, zh);
export const historyDisclaimer = (zh = true) => zh ? '这里只核对账户已有记录，不是支付成功凭证、退款到账证明或发票。课时订单金额为权益记账价值，兑换或人工发放也不等于发生现金支付。' : 'These are account records, not proof of payment, refund arrival or a tax invoice. Credit values and manual/redeemed grants do not prove a cash payment.';
export function historyLinkLabel(d, link, zh = true) {
    const event = d.source === 'lessons' && d.found && link.source === 'wallet' ? d.data.wallet_events.find((e) => e.id === link.id) : null;
    return event ? (zh ? '查看' : 'View ') + historyWord(event.kind, zh) + ' · CNY ' + event.amount + ' · #' + event.id : (zh ? '查看关联' : 'View linked ') + historyTitles[link.source][zh ? 0 : 1];
}
export function historyDetailLines(d, zh = true) {
    if (!d.found)
        return [[zh ? '查询结果' : 'Result', zh ? '当前未找到该记录，请返回列表后重新读取。' : 'Record not found. Return to the list and read again.']];
    const r = d.record, v = d.data, lines = [[zh ? '来源' : 'Source', historyTitles[d.source][zh ? 0 : 1]], [zh ? '原记录编号' : 'Source record ID', d.id], [zh ? '创建时间（UTC）' : 'Created (UTC)', r.created_at], [zh ? '记账金额（CNY）' : 'Recorded amount (CNY)', r.amount], [zh ? '当前记录状态' : 'Current recorded status', historyWord(r.status, zh)]];
    if (d.source === 'wallet') {
        lines.push([zh ? '确切关联课程' : 'Linked lesson', v.booking_id ?? (zh ? '无关联' : 'Not linked')], [zh ? '沙盒支付请求关联' : 'Sandbox intent link', v.payment_intent_id ?? (zh ? '无强关联，不根据备注猜测' : 'No exact link; notes are not inferred')]);
    }
    if (d.source === 'payments') {
        lines.push([zh ? '记录渠道' : 'Recorded channel', historyWord(v.channel, zh)], [zh ? '记录支付时间（UTC）' : 'Recorded paid time (UTC)', v.paid_at ?? '—']);
    }
    if (d.source === 'packs') {
        lines.push([zh ? '发放来源' : 'Grant source', historyWord(v.channel, zh)], [zh ? '原课时数' : 'Original credits', String(v.credits)]);
        for (const b of v.batches)
            lines.push([zh ? '课时批次' : 'Credit batch', b.id], [zh ? '当前剩余/原总数' : 'Current remaining/original total', b.credits_left + '/' + b.credits_total], [zh ? '有效期（UTC）' : 'Expires (UTC)', b.expires_at], [zh ? '批次当前状态' : 'Current batch status', historyWord(b.status, zh)]);
    }
    if (d.source === 'lessons') {
        lines.push([zh ? '老师当前显示姓名' : 'Tutor current display name', v.teacher_name ?? '—'], [zh ? '付款资产' : 'Payment asset', historyWord(r.kind, zh)], [zh ? '当前上课时间（UTC）' : 'Current lesson time (UTC)', v.starts_at], [zh ? '时长（分钟）' : 'Duration (minutes)', String(v.duration_min)], [zh ? '使用课时数' : 'Credits used', String(v.credits_used)]);
        for (const u of v.credit_uses)
            lines.push([zh ? '原课包订单' : 'Original pack order', u.order_id], [zh ? '原批次及使用课时' : 'Original batch / credits', u.batch_id + ' / ' + u.credits], [zh ? '课时恢复记录（UTC）' : 'Credit restoration record (UTC)', u.restored_at ?? '—']);
        for (const e of v.wallet_events)
            lines.push([zh ? '相关学习金流水' : 'Related balance activity', e.id + ' · ' + historyWord(e.kind, zh) + ' · CNY ' + e.amount + ' · ' + e.created_at]);
    }
    return lines;
}
