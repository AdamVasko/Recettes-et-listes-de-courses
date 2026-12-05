const express = require('express');
const { Ingredient } = require('../models');

const router = express.Router();

router.get('/', async (_req, res) => {
    try {
        const ingredients = await Ingredient.findAll({
            attributes: ['id', 'name', 'unit', 'category'],
            order: [['name', 'ASC']],
        });

        res.json(ingredients);
    } catch (error) {
        console.error('Erreur de lecture des ingrédients :', error);
        res.status(500).json({ message: 'Impossible de charger les ingrédients.' });
    }
});

module.exports = router;