const express = require('express');
const { Recipe, Ingredient } = require('../models');

const router = express.Router();

router.get('/', async (_req, res) => {
    try {
        const recipes = await Recipe.findAll({
            where: { isPublic: true },
            attributes: ['id', 'title', 'description', 'prepTime'],
            include: [{
                model: Ingredient,
                as: 'ingredients',
                attributes: ['id', 'name', 'unit'],
                through: { attributes: ['quantity'] },
            }],
            order: [['title', 'ASC']],
        });

        res.json(recipes);
    } catch (error) {
        console.error('Erreur de lecture des recettes publiques :', error);
        res.status(500).json({ message: 'Impossible de charger les recettes.' });
    }
});

module.exports = router;