const express = require('express');
const { sequelize, Recipe, Ingredient, RecipeIngredient } = require('../models');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const recipeFields = ['id', 'title', 'description', 'prepTime'];
const personalFields = [...recipeFields, 'instructions', 'isPublic'];

const recipeIngredients = {
    model: Ingredient,
    as: 'ingredients',
    attributes: ['id', 'name', 'unit'],
    through: { attributes: ['quantity'] },
};

router.get('/', async (_req, res) => {
    const recipes = await Recipe.findAll({
        where: { isPublic: true },
        attributes: recipeFields,
        include: [recipeIngredients],
        order: [['title', 'ASC']],
    });

    res.json(recipes);
});

router.get('/mine', requireAuth, async (req, res) => {
    const recipes = await Recipe.findAll({
        where: { userId: req.user.id },
        attributes: personalFields,
        include: [recipeIngredients],
        order: [['title', 'ASC']],
    });

    res.json(recipes);
});

router.post('/', requireAuth, async (req, res) => {
    const { title, description, instructions, prepTime, isPublic, ingredients } =
        req.body ?? {};

    if (
        typeof title !== 'string' || !title.trim() || title.trim().length > 255 ||
        typeof instructions !== 'string' || !instructions.trim() ||
        typeof description !== 'string' ||
        (prepTime !== null && (!Number.isSafeInteger(prepTime) || prepTime <= 0)) ||
        typeof isPublic !== 'boolean'
    ) {
        return res.status(400).json({ message: 'Vérifie les champs de la recette.' });
    }

    if (
        !Array.isArray(ingredients) ||
        ingredients.length === 0 ||
        ingredients.some((item) =>
            !Number.isSafeInteger(item?.ingredientId) ||
            item.ingredientId <= 0 ||
            !Number.isFinite(item.quantity) ||
            item.quantity <= 0
        )
    ) {
        return res.status(400).json({
            message: 'Ajoute au moins un ingrédient avec une quantité positive.',
        });
    }

    const ingredientIds = ingredients.map((item) => item.ingredientId);
    if (new Set(ingredientIds).size !== ingredientIds.length) {
        return res.status(400).json({ message: 'Un ingrédient est présent plusieurs fois.' });
    }

    try {
        const recipe = await sequelize.transaction(async (transaction) => {
            const count = await Ingredient.count({
                where: { id: ingredientIds },
                transaction,
            });

            if (count !== ingredientIds.length) return null;

            const created = await Recipe.create({
                title: title.trim(),
                description: description.trim(),
                instructions: instructions.trim(),
                prepTime,
                isPublic,
                userId: req.user.id,
            }, { transaction });

            await RecipeIngredient.bulkCreate(
                ingredients.map(({ ingredientId, quantity }) => ({
                    recipeId: created.id,
                    ingredientId,
                    quantity,
                })),
                { transaction },
            );

            return Recipe.findByPk(created.id, {
                attributes: personalFields,
                include: [recipeIngredients],
                transaction,
            });
        });

        if (!recipe) {
            return res.status(400).json({ message: 'Un ingrédient sélectionné est introuvable.' });
        }

        return res.status(201).json(recipe);
    } catch (error) {
        console.error('Erreur de création de recette :', error);
        return res.status(500).json({ message: 'Impossible de créer la recette.' });
    }
});

module.exports = router;