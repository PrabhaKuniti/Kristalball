const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

router.get('/', verifyToken, (req, res) => {
    db.all('SELECT DISTINCT base FROM opening_balances UNION SELECT DISTINCT base FROM users WHERE base IS NOT NULL', [], (err, rows) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        res.json(rows.map(r => r.base).filter(Boolean));
    });
});

router.get('/equipment', verifyToken, (req, res) => {
    db.all('SELECT DISTINCT equipment_type FROM opening_balances', [], (err, rows) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        res.json(rows.map(r => r.equipment_type));
    });
});


module.exports = router;
