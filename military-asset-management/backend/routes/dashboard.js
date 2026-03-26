const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

router.get('/', verifyToken, (req, res) => {
    let baseFilter = req.user.role !== 'Admin' && req.user.base ? req.user.base : req.query.base;

    let query = `
        SELECT 
            ob.base, 
            ob.equipment_type,
            COALESCE(ob.quantity, 0) as opening_balance,
            COALESCE(p.purchases, 0) as purchases,
            COALESCE(ti.transfers_in, 0) as transfers_in,
            COALESCE(to_out.transfers_out, 0) as transfers_out,
            COALESCE(a.assigned, 0) as assigned,
            COALESCE(e.expended, 0) as expended
        FROM opening_balances ob
        LEFT JOIN (
            SELECT base, equipment_type, SUM(quantity) as purchases 
            FROM purchases 
            ${req.query.date ? `WHERE date = '${req.query.date}'` : ''} 
            GROUP BY base, equipment_type
        ) p ON ob.base = p.base AND ob.equipment_type = p.equipment_type
        
        LEFT JOIN (
            SELECT to_base as base, equipment_type, SUM(quantity) as transfers_in 
            FROM transfers  
            ${req.query.date ? `WHERE date = '${req.query.date}'` : ''} 
            GROUP BY to_base, equipment_type
        ) ti ON ob.base = ti.base AND ob.equipment_type = ti.equipment_type
        
        LEFT JOIN (
            SELECT from_base as base, equipment_type, SUM(quantity) as transfers_out 
            FROM transfers  
            ${req.query.date ? `WHERE date = '${req.query.date}'` : ''} 
            GROUP BY from_base, equipment_type
        ) to_out ON ob.base = to_out.base AND ob.equipment_type = to_out.equipment_type
        
        LEFT JOIN (
            SELECT base, equipment_type, SUM(quantity) as assigned 
            FROM assignments WHERE status = 'Assigned' 
            ${req.query.date ? `AND date = '${req.query.date}'` : ''} 
            GROUP BY base, equipment_type
        ) a ON ob.base = a.base AND ob.equipment_type = a.equipment_type
        
        LEFT JOIN (
            SELECT base, equipment_type, SUM(quantity) as expended 
            FROM assignments WHERE status = 'Expended' 
            ${req.query.date ? `AND date = '${req.query.date}'` : ''} 
            GROUP BY base, equipment_type
        ) e ON ob.base = e.base AND ob.equipment_type = e.equipment_type
        WHERE 1=1
    `;

    const params = [];
    if (baseFilter) {
        query += ' AND ob.base = ?';
        params.push(baseFilter);
    }
    if (req.query.equipment_type) {
        query += ' AND ob.equipment_type = ?';
        params.push(req.query.equipment_type);
    }

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ message: 'Database error', error: err.message });
        
        const dashboardData = rows.map(row => {
            const net_movement = row.purchases + row.transfers_in - row.transfers_out;
            const closing_balance = row.opening_balance + net_movement - row.expended; // Usually assigned are still counted in closing inventory? YES, they are at the base but in user hands.
            
            return {
                ...row,
                net_movement,
                closing_balance
            };
        });

        res.json(dashboardData);
    });
});

module.exports = router;
