const express = require('express');
const { Recipe } = require('../models');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get('/', async (_req, res) => {
    const recipes = await Recipe.findAll({
        where: { isPublic: true },
        attributes: ['id', 'title', 'description'],
        order: [['title', 'ASC']],
    });

    res.json(recipes);
});

router.patch('/:id/unpublish', async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Identifiant de recette invalide.' });
    }

    const [updated] = await Recipe.update(
        { isPublic: false },
        { where: { id, isPublic: true } },
    );

    if (updated === 0) {
        return res.status(404).json({ message: 'Cette recette publique est introuvable.' });
    }

    return res.status(204).end();
});

module.exports = router;