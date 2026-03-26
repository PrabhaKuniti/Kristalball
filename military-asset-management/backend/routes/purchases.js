const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken, authorize } = require('../middleware/auth');

router.get('/', verifyToken, (req, res) => {
    let query = 'SELECT * FROM purchases';
    const params = [];

    // RBAC: Base Commander & Logistics Officer see only their base
    if (req.user.role !== 'Admin' && req.user.base) {
        query += ' WHERE base = ?';
        params.push(req.user.base);
    } else if (req.query.base) { // Admin filtering
        query += ' WHERE base = ?';
        params.push(req.query.base);
    }

    // Additional filters
    if (req.query.date) {
        query += (params.length ? ' AND ' : ' WHERE ') + ' date = ?';
        params.push(req.query.date);
    }
    if (req.query.equipment_type) {
        query += (params.length ? ' AND ' : ' WHERE ') + ' equipment_type = ?';
        params.push(req.query.equipment_type);
    }

    query += ' ORDER BY timestamp DESC';

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        res.json(rows);
    });
});

router.post('/', verifyToken, authorize(['Admin', 'Base Commander', 'Logistics Officer']), (req, res) => {
    const { date, equipment_type, base, quantity } = req.body;
    
    // Authorization check for base
    if (req.user.role !== 'Admin' && req.user.base !== base) {
        return res.status(403).json({ message: 'You can only record purchases for your assigned base' });
    }

    const stmt = db.prepare('INSERT INTO purchases (date, equipment_type, base, quantity, user_id) VALUES (?, ?, ?, ?, ?)');
    stmt.run([date, equipment_type, base, quantity, req.user.id], function(err) {
        if (err) return res.status(500).json({ message: 'Database error' });
        
        // Also ensure opening balance row exists for future tracking convenience
        db.run('INSERT OR IGNORE INTO opening_balances (base, equipment_type, quantity) VALUES (?, ?, 0)', [base, equipment_type]);
        
        res.json({ message: 'Purchase recorded', id: this.lastID });
    });
});

module.exports = router;
