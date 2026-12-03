require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Ingredient, Recipe } = require('./models');

async function seed() {
    try {
        await sequelize.sync({ force: true });

        const adminPassword = await bcrypt.hash('admin123', 10);
        const userPassword = await bcrypt.hash('user123', 10);

        const admin = await User.create({
            username: 'admin',
            email: 'admin@example.com',
            password: adminPassword,
            role: 'admin',
        });

        const alice = await User.create({
            username: 'alice',
            email: 'alice@example.com',
            password: userPassword,
            role: 'user',
        });

        const ingredients = await Ingredient.bulkCreate([
            { name: 'Tomate', unit: 'g', category: 'Légumes' },
            { name: 'Pâtes', unit: 'g', category: 'Féculents' },
            { name: 'Oeuf', unit: 'unité', category: 'Produits frais' },
            { name: 'Farine', unit: 'g', category: 'Épicerie' },
            { name: 'Lait', unit: 'ml', category: 'Produits laitiers' },
            { name: 'Huile d’olive', unit: 'ml', category: 'Épicerie' },
        ]);

        const pastaRecipe = await Recipe.create({
            title: 'Pâtes à la tomate',
            description: 'Recette simple et rapide pour le quotidien.',
            instructions: 'Faire cuire les pâtes. Préparer la sauce avec les tomates et l’huile d’olive. Mélanger.',
            prepTime: 20,
            isPublic: true,
            userId: admin.id,
        });

        await pastaRecipe.addIngredient(ingredients[0], { through: { quantity: 300 } });
        await pastaRecipe.addIngredient(ingredients[1], { through: { quantity: 250 } });
        await pastaRecipe.addIngredient(ingredients[5], { through: { quantity: 20 } });

        const privateRecipe = await Recipe.create({
            title: 'Crêpes secrètes d’Alice',
            description: 'Recette personnelle privée.',
            instructions: 'Mélanger la farine, les oeufs et le lait puis cuire à la poêle.',
            prepTime: 15,
            isPublic: false,
            userId: alice.id,
        });

        await privateRecipe.addIngredient(ingredients[2], { through: { quantity: 3 } });
        await privateRecipe.addIngredient(ingredients[3], { through: { quantity: 250 } });
        await privateRecipe.addIngredient(ingredients[4], { through: { quantity: 500 } });

        console.log('Base initialisée avec succès.');
        console.log('Admin : admin@example.com / admin123');
        console.log('User  : alice@example.com / user123');
        process.exit(0);
    } catch (err) {
        console.error('Erreur lors du seed :', err);
        process.exit(1);
    }
}

seed();