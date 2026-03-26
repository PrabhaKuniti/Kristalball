const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken, authorize } = require('../middleware/auth');

router.get('/', verifyToken, (req, res) => {
    let query = 'SELECT * FROM assignments';
    const params = [];

    // RBAC: Base Commander sees only their base. Log Officer does NOT have access initially,
    // but assignment says admin & base commander can assign. "Admin: Full access. Base Cmd: their base. Log Officer: Limited access to purchases and transfers."
    if (req.user.role === 'Logistics Officer') {
        return res.status(403).json({ message: 'Logistics Officers do not have access to assignments.' });
    }

    if (req.user.role !== 'Admin' && req.user.base) {
        query += ' WHERE base = ?';
        params.push(req.user.base);
    } else if (req.query.base) {
        query += ' WHERE base = ?';
        params.push(req.query.base);
    }

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        res.json(rows);
    });
});

router.post('/', verifyToken, authorize(['Admin', 'Base Commander']), (req, res) => {
    const { date, equipment_type, base, assigned_to, quantity, status } = req.body;
    
    // Authorization check
    if (req.user.role !== 'Admin' && req.user.base !== base) {
        return res.status(403).json({ message: 'You can only record assignments/expenditures for your assigned base' });
    }

    const stmt = db.prepare('INSERT INTO assignments (date, equipment_type, base, assigned_to, quantity, status, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)');
    stmt.run([date, equipment_type, base, assigned_to, quantity, status, req.user.id], function(err) {
        if (err) return res.status(500).json({ message: 'Database error' });
        res.json({ message: 'Assignment/Expenditure recorded', id: this.lastID });
    });
});

module.exports = router;
