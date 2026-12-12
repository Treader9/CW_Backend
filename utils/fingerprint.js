// Which website sent the request
function requestOrigin(req) {
    const origin = req.get('origin');
    if (origin) return origin;

    const referer = req.get('referer');
    if (referer) {
        try {
            return new URL(referer).origin;
        } catch {
            return '';
        }
    }
    return '';
}

// Describes the browser, machine and origin making this request, as plain text ( was going to use crypto module but unsure).
function buildFingerprint(req) {
    const parts = [
        req.get('user-agent') || '',
        req.get('accept-language') || '',
        requestOrigin(req),
        req.ip || ''
    ];
    return parts.join('|');
}

module.exports = { buildFingerprint };