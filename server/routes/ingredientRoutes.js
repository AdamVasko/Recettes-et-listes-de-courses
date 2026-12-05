const express = require('express');
const { sequelize, Ingredient, RecipeIngredient, ShoppingListItem } = require('../models');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();
const fields = ['id', 'name', 'unit', 'category'];

function readIngredient(body) {
    const { name, unit, category } = body ?? {};
    const values = [name, unit, category];

    if (values.some((value) =>
        typeof value !== 'string' || !value.trim() || value.trim().length > 255
    )) {
        return null;
    }

    return {
        name: name.trim(),
        unit: unit.trim(),
        category: category.trim(),
    };
}

function ingredientResponse(ingredient) {
    const { id, name, unit, category } = ingredient;
    return { id, name, unit, category };
}

async function saveIngredient(req, res, ingredient = null) {
    const data = readIngredient(req.body);

    if (!data) {
        return res.status(400).json({
            message: 'Renseigne le nom, l’unité et la catégorie.',
        });
    }

    try {
        const saved = ingredient
            ? await ingredient.update(data)
            : await Ingredient.create(data);

        return res.status(ingredient ? 200 : 201).json(ingredientResponse(saved));
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({ message: 'Ce nom d’ingrédient existe déjà.' });
        }

        console.error('Erreur d’enregistrement de l’ingrédient :', error);
        return res.status(500).json({ message: 'Impossible d’enregistrer l’ingrédient.' });
    }
}

router.get('/', async (_req, res) => {
    const ingredients = await Ingredient.findAll({
        attributes: fields,
        order: [['name', 'ASC']],
    });

    res.json(ingredients);
});

router.post('/', requireAuth, requireAdmin, (req, res) => saveIngredient(req, res));

router.put('/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Identifiant d’ingrédient invalide.' });
    }

    const ingredient = await Ingredient.findByPk(id);
    if (!ingredient) {
        return res.status(404).json({ message: 'Ingrédient introuvable.' });
    }

    return saveIngredient(req, res, ingredient);
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Identifiant d’ingrédient invalide.' });
    }

    const result = await sequelize.transaction(async (transaction) => {
        const ingredient = await Ingredient.findByPk(id, { transaction });
        if (!ingredient) return 'missing';

        const inRecipe = await RecipeIngredient.count({
            where: { ingredientId: id },
            transaction,
        });
        const inList = await ShoppingListItem.count({
            where: { ingredientId: id },
            transaction,
        });

        if (inRecipe || inList) return 'used';

        await ingredient.destroy({ transaction });
        return 'deleted';
    });

    if (result === 'missing') {
        return res.status(404).json({ message: 'Ingrédient introuvable.' });
    }

    if (result === 'used') {
        return res.status(409).json({
            message: 'Cet ingrédient est utilisé dans une recette ou une liste de courses.',
        });
    }

    return res.status(204).end();
});

module.exports = router;