const jwt = require('jsonwebtoken');
const { User } = require('../models');

async function requireAuth(req, res, next) {
    try {
        const token = req.cookies.token;
        if (!token) {
            return res.status(401).json({ message: 'Authentification requise.' });
        }

        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findByPk(payload.id, {
            attributes: { exclude: ['password'] },
        });

        if (!user) {
            return res.status(401).json({ message: 'Utilisateur introuvable.' });
        }

        req.user = user;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Session invalide ou expirée.' });
    }
}

function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Accès réservé aux administrateurs.' });
    }
    next();
}

module.exports = { requireAuth, requireAdmin };