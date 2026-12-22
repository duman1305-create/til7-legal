// Public operating guidance shipped with the site, not private policy or live eligibility.
// Keep published id/version content stable; add a new version for substantive revisions.
export const knowledgeTopics=Object.freeze({all:'全部主题',order:'订单与付款记录',cancel:'取消结果',reschedule:'改约',classroom:'课堂准备',study:'作业与反馈',case:'同案补充'});
const rows=[
 {id:'lesson-records',version:1,topic:'order',scope:'current',title:'核对本课订单和记录',keywords:'订单 学习金 课时 付款 流水 payment wallet credits order',applies:'当前原订单可核验，需要核对本课扣款或账户记录。',checks:['核对同一课程编号、当前状态、学习金或课时资产及实际关联记录。','账户记账不是现金支付成功、外部退款到账证明或发票；不要据金额推断退款资格。'],reply:'若订单与流水查询已开放，请从课表选择这节课，打开“课程订单与流水”，核对课程编号、付款资产及关联记录。账户记录不等于现金支付成功、外部退款到账或发票。'},
 {id:'cancel-original-result',version:1,topic:'cancel',scope:'current',title:'取消前核规则，结果未知先查原请求',keywords:'取消 退款 结果 未知 回执 cancellation refund unknown',applies:'当前原订单可核验；仍已预约时由取消页核资格，已取消仅核原结果，已完课不引导新取消。',checks:['使用取消页面当前规则和本次结果说明，不从案件摘要判断是否可取消。','不要写固定免费窗口、退款比例、到账时间或承诺；暂未找到不代表未执行。'],reply:'若课程仍已预约且需要取消，请读取取消页面当前规则和本次结果说明，再决定是否确认；已完课不再发起新取消。提交后若结果不明，请查看上次的取消结果；暂未找到回执不表示没有执行，请勿重复提交。课程已取消时，请核对该次原结果，不重新取消。'},
 {id:'reschedule-consent',version:1,topic:'reschedule',scope:'confirmed',title:'改约需对方确认',keywords:'改约 时间 时区 日历 接受 reschedule timezone calendar',applies:'当前原课程仍为已确认，需要调整时间；实际资格由改约页面核定。',checks:['核对当前时间、显示时区、自助截止与对方是否已接受。','申请不占位、不表示改约成功；未接受前保留原时间。'],reply:'如需调整这节课，请在本课“申请 / 查看改约”中核对当前时间、显示时区和自助截止。申请不占位，等待对方接受前保留原时间；接受后请重新导出日历。是否可申请以改约页面当前核验为准。'},
 {id:'classroom-preparation',version:1,topic:'classroom',scope:'confirmed',title:'课堂准备与手动重连',keywords:'课堂 准备 连接 摄像头 麦克风 权限 classroom reconnect audio video',applies:'当前原课程仍为已确认，学生需要核对课堂准备或连接提示。',checks:['实际入口在课表的本课“课堂准备”，原订单页没有课堂按钮。','准备页和连接状态不证明真人授课、到课或完课；可入课资格仍由当前课堂页面判断。'],reply:'请从课表选择本课“课堂准备”，刷新课程状态并核对可入课时间。设备权限或连接异常时，请保留具体提示；返回前台后需手动重新核验、连接。退出连接不会取消课程、自动完课或结算。准备信息不证明已授课或到课。'},
 {id:'homework-versions',version:1,topic:'study',scope:'current',title:'按发布版本查作业和反馈',keywords:'作业 发布 版本 答案 反馈 历史 homework feedback version',applies:'当前原订单可核验，需要查看课后发布、答案或反馈历史。',checks:['未读取作业内容时只给操作指引，不断言老师已发布、答案已收到或已反馈。','具体答案和反馈修订对应指定发布版本，不能用新答案表示已批改。'],reply:'若本课已有老师发布的总结与练习，请在本课“作业与老师反馈”查看发布版本；打开完整历史，依次选择发布版本、具体答案和反馈修订。旧版本答案、反馈只对应该版本，新答案不代表已批改。'},
 {id:'same-case-details',version:1,topic:'case',scope:'case',title:'同案补充问题与资料范围',keywords:'补充 服务记录 重新打开 升级 提示 case details reopen',applies:'本人原服务案件仍可读；当前订单不可核验时也可提供此中性指引。',checks:['只请对方提供发生时间、操作和页面提示，不索取密码、验证码、卡号或证件。','不透露内部责任人或计划，不以重开、升级表示处理时限或退款结果。'],reply:'请在同一案件补充问题发生时间、具体操作及页面提示，并读取该案服务记录。请勿发送密码、验证码、卡号或身份证件。已处理案件再次补充会重新打开；这不代表承诺处理时限或退款结果。'}
];
export const supportKnowledge=Object.freeze(rows.map(r=>Object.freeze({...r,checks:Object.freeze([...r.checks])})));
export function knowledgeArticle(id,version){return supportKnowledge.find(r=>r.id===id&&r.version===version)??null;}
export function searchKnowledge(query='',topic='all'){
 if(typeof query!=='string'||[...query].length>120||!Object.hasOwn(knowledgeTopics,topic))return [];
 const terms=query.normalize('NFKC').toLocaleLowerCase('en').trim().split(/\s+/u).filter(Boolean);
 return supportKnowledge.filter(r=>(topic==='all'||r.topic===topic)&&terms.every(t=>(r.title+' '+r.keywords+' '+r.applies+' '+r.reply).normalize('NFKC').toLocaleLowerCase('en').includes(t)));
}
export function knowledgeEligibility(article,detail){
 if(!article||knowledgeArticle(article.id,article.version)!==article||!detail?.found||!detail.case)return {allowed:false,message:'请先读取同一原案件。'};
 if(article.scope==='case')return {allowed:true,message:'仅提供同案补充指引，不判断课程操作资格。'};
 const order=detail.current_order;
 if(!order||order.id!==detail.case.booking||order.owner!==detail.case.owner)return {allowed:false,message:'当前原订单或成员不可核验；仅可使用同案补充指引。'};
 if(article.scope==='confirmed'&&order.status!=='confirmed')return {allowed:false,message:'此指引只适用于当前仍已确认的原课程，请核对当前订单。'};
 return {allowed:true,message:'带入前将再次读取原案件和当前订单；具体操作资格仍以对应页面核验为准。'};
}
export function knowledgeReply(article){if(!article||knowledgeArticle(article.id,article.version)!==article)throw Error('support_advice_invalid');return '参考指引：'+article.title+'（第'+article.version+'版）\n'+article.reply;}
