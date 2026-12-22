// Generated from lessonPublicMaterials.ts. Do not edit independently.
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function publicMaterialsEnabled(config) { const f = config?.PUBLIC_MATERIALS; return f?.enabled === true && f.environment === 'isolated'; }
export function parsePublicMaterial(m) {
    if (!m || !uuid.test(m.id) || typeof m.title !== 'string' || !m.title || !['pdf', 'png'].includes(m.kind) || !Number.isSafeInteger(m.bytes) || typeof m.source !== 'string' || typeof m.rights_holder !== 'string' || typeof m.license_type !== 'string' || !(m.license_expires_at === null || typeof m.license_expires_at === 'string'))
        throw Error('public_material_invalid');
    return { id: m.id.toLowerCase(), title: m.title, language: String(m.language), level: String(m.level), kind: m.kind, bytes: m.bytes, source: m.source, rights_holder: m.rights_holder, license_type: m.license_type, license_expires_at: m.license_expires_at };
}
export function parseLessonPublicMaterials(v, actor, booking) {
    if (!v || v.actor !== actor || String(v.booking).toLowerCase() !== booking.toLowerCase() || !Array.isArray(v.items))
        throw Error('public_material_invalid');
    return v.items.map(parsePublicMaterial);
}
export function parseCatalog(v) { if (!Array.isArray(v))
    throw Error('public_material_invalid'); return v.map(parsePublicMaterial); }
export const publicMaterialAttribution = (m, zh = true) => (zh ? '来源：' : 'Source: ') + m.source + (zh ? ' · 版权：' : ' · Rights: ') + m.rights_holder;
export const publicMaterialNotice = (zh = true) => zh ? '平台公共教材仅供本课学习使用，请保留来源与版权说明，不得转售或公开转载。' : 'Platform materials are for this lesson only. Keep the source and rights notice; do not resell or republish.';
