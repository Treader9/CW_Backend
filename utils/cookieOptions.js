const isSecure = process.env.COOKIE_SECURE === 'true';

//login session
const sessionCookie ={
    httpOnly: true,
    secure: isSecure,
    sameSite: 'lax',
    maxAge: 60*60*1000
}

//preference cookie
const preferenceCookie ={
    httpOnly: true,
    secure: isSecure,
    sameSite: 'lax',
    maxAge: 365 * 24 *60 * 60 *1000
}

module.exports ={sessionCookie, preferenceCookie};