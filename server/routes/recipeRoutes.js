const express = require('express');
const { Recipe, Ingredient } = require('../models');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const recipeFields = ['id', 'title', 'description', 'prepTime'];
const recipeIngredients = {
    model: Ingredient,
    as: 'ingredients',
    attributes: ['id', 'name', 'unit'],
    through: { attributes: ['quantity'] },
};

router.get('/', async (_req, res) => {
    try {
        const recipes = await Recipe.findAll({
            where: { isPublic: true },
            attributes: recipeFields,
            include: [recipeIngredients],
            order: [['title', 'ASC']],
        });

        res.json(recipes);
    } catch (error) {
        console.error('Erreur de lecture des recettes publiques :', error);
        res.status(500).json({ message: 'Impossible de charger les recettes.' });
    }
});

router.get('/mine', requireAuth, async (req, res) => {
    try {
        const recipes = await Recipe.findAll({
            where: { userId: req.user.id },
            attributes: [...recipeFields, 'instructions', 'isPublic'],
            include: [recipeIngredients],
            order: [['title', 'ASC']],
        });

        res.json(recipes);
    } catch (error) {
        console.error('Erreur de lecture des recettes personnelles :', error);
        res.status(500).json({ message: 'Impossible de charger tes recettes.' });
    }
});

module.exports = router;