const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken, authorize } = require('../middleware/auth');

router.get('/', verifyToken, (req, res) => {
    let query = 'SELECT * FROM transfers';
    const params = [];

    // RBAC: Base Commander & Logistics Officer see only transfers involving their base
    if (req.user.role !== 'Admin' && req.user.base) {
        query += ' WHERE (from_base = ? OR to_base = ?)';
        params.push(req.user.base, req.user.base);
    } else if (req.query.base) { // Admin filtering
        query += ' WHERE (from_base = ? OR to_base = ?)';
        params.push(req.query.base, req.query.base);
    }

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        res.json(rows);
    });
});

router.post('/', verifyToken, authorize(['Admin', 'Base Commander', 'Logistics Officer']), (req, res) => {
    const { date, equipment_type, from_base, to_base, quantity } = req.body;
    
    // Authorization check
    if (req.user.role !== 'Admin' && req.user.base !== from_base) {
        return res.status(403).json({ message: 'You can only transfer from your assigned base' });
    }

    const stmt = db.prepare('INSERT INTO transfers (date, equipment_type, from_base, to_base, quantity, user_id) VALUES (?, ?, ?, ?, ?, ?)');
    stmt.run([date, equipment_type, from_base, to_base, quantity, req.user.id], function(err) {
        if (err) return res.status(500).json({ message: 'Database error' });

        // Ensure both bases have opening balances to avoid errors later
        db.run('INSERT OR IGNORE INTO opening_balances (base, equipment_type, quantity) VALUES (?, ?, 0)', [from_base, equipment_type]);
        db.run('INSERT OR IGNORE INTO opening_balances (base, equipment_type, quantity) VALUES (?, ?, 0)', [to_base, equipment_type]);

        res.json({ message: 'Transfer recorded', id: this.lastID });
    });
});

module.exports = router;
