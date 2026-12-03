const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { User } = require('../models');

function setAuthCookie(res, user) {
    const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
    );

    res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
}

function formatUser(user) {
    return {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
    };
}

async function register(req, res) {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: 'Tous les champs sont obligatoires.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères.' });
        }

        const existing = await User.findOne({
            where: {
                [Op.or]: [{ email: email.toLowerCase().trim() }, { username: username.trim() }],
            },
        });

        if (existing) {
            return res.status(409).json({ message: 'Email ou nom d’utilisateur déjà utilisé.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            username: username.trim(),
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: 'user',
        });

        setAuthCookie(res, user);
        return res.status(201).json({ user: formatUser(user) });
    } catch (err) {
        return res.status(500).json({ message: 'Erreur lors de l’inscription.' });
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email et mot de passe requis.' });
        }

        const user = await User.findOne({
            where: { email: email.toLowerCase().trim() },
        });

        if (!user) {
            return res.status(401).json({ message: 'Identifiants incorrects.' });
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res.status(401).json({ message: 'Identifiants incorrects.' });
        }

        setAuthCookie(res, user);
        return res.status(200).json({ user: formatUser(user) });
    } catch (err) {
        return res.status(500).json({ message: 'Erreur lors de la connexion.' });
    }
}

function logout(req, res) {
    res.clearCookie('token', {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
    });
    return res.status(200).json({ message: 'Déconnexion réussie.' });
}

function me(req, res) {
    return res.status(200).json({ user: formatUser(req.user) });
}

module.exports = { register, login, logout, me };