const express = require('express');
const { ShoppingList, ShoppingListItem, Ingredient, Recipe } = require('../models');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
    try {
        const lists = await ShoppingList.findAll({
            where: { userId: req.user.id },
            include: [
                {
                    model: ShoppingListItem,
                    as: 'items',
                    include: [
                        {
                            model: Ingredient,
                            as: 'ingredient',
                            attributes: ['id', 'name', 'unit'],
                        },
                    ],
                },
            ],
        });

        return res.json(lists);
    } catch (error) {
        console.error('Erreur de chargement des listes :', error);
        return res.status(500).json({ message: 'Impossible de charger les listes.' });
    }
});

router.put('/:id', requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

    if (!Number.isSafeInteger(id) || id <= 0 || !name || name.length > 255) {
        return res.status(400).json({ message: 'Identifiant ou nom de liste invalide.' });
    }

    try {
        const [updated] = await ShoppingList.update(
            { name },
            { where: { id, userId: req.user.id } },
        );

        if (updated === 0) {
            return res.status(404).json({ message: 'Liste introuvable.' });
        }

        const list = await ShoppingList.findByPk(id);
        return res.json(list);
    } catch (error) {
        console.error('Erreur de modification de liste :', error);
        return res.status(500).json({ message: 'Impossible de modifier la liste.' });
    }
});

router.delete('/:id', requireAuth, async (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Identifiant de liste invalide.' });
    }

    try {
        const deleted = await ShoppingList.destroy({
            where: { id, userId: req.user.id },
        });

        if (deleted === 0) {
            return res.status(404).json({ message: 'Liste introuvable.' });
        }

        return res.status(204).end();
    } catch (error) {
        console.error('Erreur de suppression de liste :', error);
        return res.status(500).json({ message: 'Impossible de supprimer la liste.' });
    }
});


router.post('/:id/items', requireAuth, async (req, res) => {
    const listId = Number(req.params.id);
    const { ingredientId, customName, quantity = 1, unit } = req.body ?? {};

    if (!Number.isSafeInteger(listId) || listId <= 0) {
        return res.status(400).json({ message: 'Identifiant de liste invalide.' });
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
        return res.status(400).json({ message: 'La quantité doit être positive.' });
    }

    try {
        const list = await ShoppingList.findOne({
            where: { id: listId, userId: req.user.id },
        });

        if (!list) {
            return res.status(404).json({ message: 'Liste introuvable.' });
        }

        const itemData = {
            shoppingListId: list.id,
            quantity,
        };

        if (ingredientId !== undefined && ingredientId !== null && ingredientId !== '') {
            const id = Number(ingredientId);

            if (!Number.isSafeInteger(id) || id <= 0) {
                return res.status(400).json({ message: 'Ingrédient invalide.' });
            }

            const ingredient = await Ingredient.findByPk(id);

            if (!ingredient) {
                return res.status(400).json({ message: 'Ingrédient introuvable.' });
            }

            itemData.ingredientId = ingredient.id;
            itemData.unit = ingredient.unit;
        } else {
            const name = typeof customName === 'string' ? customName.trim() : '';

            if (!name || name.length > 255) {
                return res.status(400).json({ message: 'Donne un nom d’article valide.' });
            }

            itemData.customName = name;
            itemData.unit = typeof unit === 'string' ? unit.trim() : null;
        }

        const item = await ShoppingListItem.create(itemData);
        const createdItem = await ShoppingListItem.findByPk(item.id, {
            include: [{ model: Ingredient, as: 'ingredient', attributes: ['id', 'name', 'unit'] }],
        });

        return res.status(201).json(createdItem);
    } catch (error) {
        console.error('Erreur d’ajout d’article :', error);
        return res.status(500).json({ message: 'Impossible d’ajouter l’article.' });
    }
});


router.patch('/:id/items/:itemId', requireAuth, async (req, res) => {
    const listId = Number(req.params.id);
    const itemId = Number(req.params.itemId);
    const updates = {};

    if (!Number.isSafeInteger(listId) || listId <= 0 ||
        !Number.isSafeInteger(itemId) || itemId <= 0) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    if (Object.hasOwn(req.body ?? {}, 'isChecked')) {
        if (typeof req.body.isChecked !== 'boolean') {
            return res.status(400).json({ message: 'État de l’article invalide.' });
        }
        updates.isChecked = req.body.isChecked;
    }

    if (Object.hasOwn(req.body ?? {}, 'quantity')) {
        if (!Number.isFinite(req.body.quantity) || req.body.quantity <= 0) {
            return res.status(400).json({ message: 'La quantité doit être positive.' });
        }
        updates.quantity = req.body.quantity;
    }

    if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: 'Aucune modification indiquée.' });
    }

    try {
        const list = await ShoppingList.findOne({
            where: { id: listId, userId: req.user.id },
        });

        if (!list) {
            return res.status(404).json({ message: 'Liste introuvable.' });
        }

        const item = await ShoppingListItem.findOne({
            where: { id: itemId, shoppingListId: list.id },
        });

        if (!item) {
            return res.status(404).json({ message: 'Article introuvable.' });
        }

        await item.update(updates);
        return res.json(item);
    } catch (error) {
        console.error('Erreur de modification d’article :', error);
        return res.status(500).json({ message: 'Impossible de modifier l’article.' });
    }
});

router.delete('/:id/items/:itemId', requireAuth, async (req, res) => {
    const listId = Number(req.params.id);
    const itemId = Number(req.params.itemId);

    if (!Number.isSafeInteger(listId) || listId <= 0 ||
        !Number.isSafeInteger(itemId) || itemId <= 0) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    try {
        const list = await ShoppingList.findOne({
            where: { id: listId, userId: req.user.id },
        });

        if (!list) {
            return res.status(404).json({ message: 'Liste introuvable.' });
        }

        const deleted = await ShoppingListItem.destroy({
            where: { id: itemId, shoppingListId: list.id },
        });

        if (deleted === 0) {
            return res.status(404).json({ message: 'Article introuvable.' });
        }

        return res.status(204).end();
    } catch (error) {
        console.error('Erreur de suppression d’article :', error);
        return res.status(500).json({ message: 'Impossible de supprimer l’article.' });
    }
});


router.post('/:id/import-recipe/:recipeId', requireAuth, async (req, res) => {
    const listId = Number(req.params.id);
    const recipeId = Number(req.params.recipeId);

    if (!Number.isSafeInteger(listId) || listId <= 0 ||
        !Number.isSafeInteger(recipeId) || recipeId <= 0) {
        return res.status(400).json({ message: 'Identifiant invalide.' });
    }

    try {
        const list = await ShoppingList.findOne({
            where: { id: listId, userId: req.user.id },
        });

        if (!list) {
            return res.status(404).json({ message: 'Liste introuvable.' });
        }

        const recipe = await Recipe.findByPk(recipeId, {
            include: [{
                model: Ingredient,
                as: 'ingredients',
                through: { attributes: ['quantity'] },
            }],
        });

        if (!recipe) {
            return res.status(404).json({ message: 'Recette introuvable.' });
        }

        if (!recipe.isPublic && recipe.userId !== req.user.id) {
            return res.status(403).json({ message: 'Cette recette n’est pas accessible.' });
        }

        const items = await ShoppingListItem.bulkCreate(
            recipe.ingredients.map((ingredient) => ({
                shoppingListId: list.id,
                ingredientId: ingredient.id,
                quantity: ingredient.RecipeIngredient.quantity,
                unit: ingredient.unit,
            })),
        );

        return res.status(201).json({ added: items.length });
    } catch (error) {
        console.error('Erreur d’import de recette :', error);
        return res.status(500).json({ message: 'Impossible d’importer la recette.' });
    }
});

module.exports = router;
router.post('/', requireAuth, async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';

    if (!name || name.length > 255) {
        return res.status(400).json({ message: 'Donne un nom de liste valide.' });
    }

    try {
        const list = await ShoppingList.create({
            name,
            userId: req.user.id,
        });

        return res.status(201).json(list);
    } catch (error) {
        console.error('Erreur de création de liste :', error);
        return res.status(500).json({ message: 'Impossible de créer la liste.' });
    }
});