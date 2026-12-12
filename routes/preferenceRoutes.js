const express = require('express');
const {preferenceCookie} = require('../utils/cookieOptions.js');

const router = express.Router();
const THEMES = ['light', 'dark'];


// anyone can see thir saved theme
router.get('/', (req, res) => {
    const saved = req.cookies.theme;
    const theme = THEMES.includes(saved) ? saved : 'light';
    return res.status(200).json({theme});
});

//saving new theme for maxage
router.put('/', (req, res) => {
    const theme = req.body && req.body.theme;
    if (!THEMES.includes(theme)) {
        return res.status(400).json({error: 'Theme must be light or dark'});
    }
    res.cookie('theme', theme, preferenceCookie);
    return res.status(200).json({theme});
});

module.exports = router;