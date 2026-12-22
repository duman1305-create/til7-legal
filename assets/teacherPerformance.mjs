// Generated from teacherPerformance.ts. Do not edit independently.
const KEYS = ['total', 'completed', 'awaiting_settlement', 'cancelled_by_student', 'cancelled_late', 'cancelled_by_teacher', 'cancelled_by_admin', 'trial'];
const n = (v) => Number.isSafeInteger(v) && v >= 0;
export function teacherPerformanceEnabled(config) { const f = config?.TEACHER_PERFORMANCE; return f?.enabled === true && f.environment === 'isolated'; }
export function parseTeacherPerformance(v, actor) {
    if (!v || v.version !== 1 || v.actor !== actor || v.window_days !== 90 || typeof v.since !== 'string' || typeof v.until !== 'string' || !v.lessons || !KEYS.every(k => n(v.lessons[k])) || !v.ratings || !n(v.ratings.count) || !n(v.disputes_held))
        throw Error('teacher_performance_invalid');
    const avg = v.ratings.average === null ? null : Number(v.ratings.average);
    if (avg !== null && !(avg >= 1 && avg <= 5))
        throw Error('teacher_performance_invalid');
    const dist = {};
    for (const k of ['1', '2', '3', '4', '5']) {
        if (!n(v.ratings.distribution?.[k]))
            throw Error('teacher_performance_invalid');
        dist[k] = v.ratings.distribution[k];
    }
    return { since: v.since, until: v.until, lessons: Object.fromEntries(KEYS.map(k => [k, v.lessons[k]])), ratings: { count: v.ratings.count, average: avg, distribution: dist }, disputes_held: v.disputes_held };
}
const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—';
// Plain lines shared by Web and App. Rates are shown only as facts about the teacher's own lessons.
export function teacherPerformanceLines(p, zh = true) {
    const t = (a, b) => zh ? a : b, l = p.lessons;
    return [
        t('统计范围：最近90天内已开始的课程（不含未来课程）', 'Window: lessons started in the last 90 days (future lessons excluded)'),
        t('已完成 ', 'Completed ') + l.completed + t(' 节，待结算 ', ' · awaiting settlement ') + l.awaiting_settlement + t(' 节，共 ', ' · total ') + l.total + t(' 节', ''),
        t('你取消 ', 'Cancelled by you ') + l.cancelled_by_teacher + t(' 节（占 ', ' (') + pct(l.cancelled_by_teacher, l.total) + t('）', ')'),
        t('学生提前取消 ', 'Cancelled early by students ') + l.cancelled_by_student + t(' 节，学生迟取消 ', ' · late cancellations ') + l.cancelled_late + t(' 节', ''),
        t('平台取消 ', 'Cancelled by the platform ') + l.cancelled_by_admin + t(' 节；体验课 ', ' · trial lessons ') + l.trial + t(' 节', ''),
        p.ratings.count ? t('评分 ', 'Rating ') + p.ratings.average.toFixed(2) + t('（', ' (') + p.ratings.count + t(' 条评价）', ' reviews)') : t('最近90天暂无评价', 'No reviews in the last 90 days'),
        t('争议冻结中的课程 ', 'Lessons on dispute hold ') + p.disputes_held + t(' 节', ''),
        t('准时进入：视频课堂接通后统计', 'Punctuality: available once the video classroom is connected'),
        t('这些数据只有你本人能看到，不用于排名，也不会自动限制接课。', 'Only you can see this. It is not used for ranking and never limits your bookings automatically.')
    ];
}
