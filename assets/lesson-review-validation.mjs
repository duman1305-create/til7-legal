// Generated from lessonNotes.ts validators.
export const noteChars = (body) => Array.from(body).length;
export function validNoteBody(body) {
    if (typeof body !== 'string' || noteChars(body) > 5000 || body.includes('\u0000'))
        return false;
    for (let i = 0; i < body.length; i++) {
        const code = body.charCodeAt(i);
        if (code >= 0xd800 && code <= 0xdbff) {
            const next = body.charCodeAt(++i);
            if (!(next >= 0xdc00 && next <= 0xdfff))
                return false;
        }
        else if (code >= 0xdc00 && code <= 0xdfff)
            return false;
    }
    return true;
}
