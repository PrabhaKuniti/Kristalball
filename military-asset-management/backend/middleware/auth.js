const jwt = require('jsonwebtoken');

const SECRET_KEY = 'SECRET_MILITARY_KEY';

const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(403).json({ message: 'No token provided' });

    const token = authHeader.split(' ')[1];
    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) return res.status(401).json({ message: 'Unauthorized' });
        req.user = decoded; // { id, username, role, base }
        next();
    });
};

const authorize = (roles = []) => {
    if (typeof roles === 'string') {
        roles = [roles];
    }

    return [
        verifyToken,
        (req, res, next) => {
            if (roles.length && !roles.includes(req.user.role)) {
                return res.status(403).json({ message: 'Forbidden: Insufficient privileges' });
            }
            next();
        }
    ];
};

module.exports = { verifyToken, authorize, SECRET_KEY };
