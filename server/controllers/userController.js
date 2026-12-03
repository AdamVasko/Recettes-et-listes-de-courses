const { User } = require('../models');

async function getAllUsers(req, res) {
    try {
        const users = await User.findAll({
            attributes: { exclude: ['password'] },
            order: [['createdAt', 'DESC']],
        });
        return res.status(200).json(users);
    } catch (err) {
        return res.status(500).json({ message: 'Erreur lors de la récupération des utilisateurs.' });
    }
}

async function updateUserRole(req, res) {
    try {
        const { id } = req.params;
        const { role } = req.body;

        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ message: 'Rôle invalide.' });
        }

        if (Number(id) === req.user.id) {
            return res.status(400).json({ message: 'Impossible de modifier votre propre rôle.' });
        }

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur introuvable.' });
        }

        user.role = role;
        await user.save();

        return res.status(200).json({
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
        });
    } catch (err) {
        return res.status(500).json({ message: 'Erreur lors de la mise à jour du rôle.' });
    }
}

async function deleteUser(req, res) {
    try {
        const { id } = req.params;

        if (Number(id) === req.user.id) {
            return res.status(400).json({ message: 'Impossible de supprimer votre propre compte.' });
        }

        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur introuvable.' });
        }

        await user.destroy();
        return res.status(200).json({ message: 'Utilisateur supprimé.' });
    } catch (err) {
        return res.status(500).json({ message: 'Erreur lors de la suppression.' });
    }
}

module.exports = { getAllUsers, updateUserRole, deleteUser };