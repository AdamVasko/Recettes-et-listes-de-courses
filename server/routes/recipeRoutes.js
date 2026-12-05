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

function validateRecipe(body) {
    const { title, description, instructions, prepTime, isPublic, ingredients } =
        body ?? {};

    if (
        typeof title !== 'string' || !title.trim() || title.trim().length > 255 ||
        typeof description !== 'string' ||
        typeof instructions !== 'string' || !instructions.trim() ||
        (prepTime !== null && (!Number.isSafeInteger(prepTime) || prepTime <= 0)) ||
        typeof isPublic !== 'boolean'
    ) {
        return { error: 'Vérifie les champs de la recette.' };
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
        return { error: 'Ajoute au moins un ingrédient avec une quantité positive.' };
    }

    const ingredientIds = ingredients.map(({ ingredientId }) => ingredientId);

    if (new Set(ingredientIds).size !== ingredientIds.length) {
        return { error: 'Un ingrédient est présent plusieurs fois.' };
    }

    return {
        fields: {
            title: title.trim(),
            description: description.trim(),
            instructions: instructions.trim(),
            prepTime,
            isPublic,
        },
        ingredients,
        ingredientIds,
    };
}

async function saveRecipe(req, res, recipeId = null) {
    const data = validateRecipe(req.body);
    if (data.error) {
        return res.status(400).json({ message: data.error });
    }

    try {
        const result = await sequelize.transaction(async (transaction) => {
            const owner = { userId: req.user.id };

            const count = await Ingredient.count({
                where: { id: data.ingredientIds },
                transaction,
            });

            if (count !== data.ingredientIds.length) {
                return { status: 400, message: 'Un ingrédient sélectionné est introuvable.' };
            }

            let id = recipeId;

            if (id === null) {
                const created = await Recipe.create(
                    { ...data.fields, ...owner },
                    { transaction },
                );
                id = created.id;
            } else {
                const [updated] = await Recipe.update(data.fields, {
                    where: { id, ...owner },
                    transaction,
                });

                if (updated === 0) {
                    return { status: 404, message: 'Recette introuvable.' };
                }

                await RecipeIngredient.destroy({
                    where: { recipeId: id },
                    transaction,
                });
            }

            await RecipeIngredient.bulkCreate(
                data.ingredients.map(({ ingredientId, quantity }) => ({
                    recipeId: id,
                    ingredientId,
                    quantity,
                })),
                { transaction },
            );

            const recipe = await Recipe.findByPk(id, {
                attributes: personalFields,
                include: [recipeIngredients],
                transaction,
            });

            return { status: recipeId === null ? 201 : 200, recipe };
        });

        if (result.message) {
            return res.status(result.status).json({ message: result.message });
        }

        return res.status(result.status).json(result.recipe);
    } catch (error) {
        console.error('Erreur d’enregistrement de recette :', error);
        return res.status(500).json({ message: 'Impossible d’enregistrer la recette.' });
    }
}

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

router.post('/', requireAuth, (req, res) => saveRecipe(req, res));

router.put('/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Identifiant de recette invalide.' });
    }

    return saveRecipe(req, res, id);
});

router.delete('/:id', requireAuth, async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Identifiant de recette invalide.' });
    }

    const deleted = await Recipe.destroy({
        where: { id, userId: req.user.id },
    });

    if (deleted === 0) {
        return res.status(404).json({ message: 'Recette introuvable.' });
    }

    return res.status(204).end();
});

module.exports = router;