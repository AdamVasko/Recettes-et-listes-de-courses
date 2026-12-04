const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    role: {
        type: DataTypes.ENUM('user', 'admin'),
        defaultValue: 'user',
        allowNull: false,
    },
});

const Ingredient = sequelize.define('Ingredient', {
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    unit: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'g',
    },
    category: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'Autre',
    },
});

const Recipe = sequelize.define('Recipe', {
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    instructions: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    prepTime: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    isPublic: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false,
    },
});

const RecipeIngredient = sequelize.define('RecipeIngredient', {
    quantity: {
        type: DataTypes.FLOAT,
        allowNull: false,
    },
});

const ShoppingList = sequelize.define('ShoppingList', {
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
});

const ShoppingListItem = sequelize.define('ShoppingListItem', {
    customName: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    quantity: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 1,
    },
    unit: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    isChecked: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false,
    },
});

User.hasMany(Recipe, { foreignKey: 'userId', onDelete: 'CASCADE' });
Recipe.belongsTo(User, { foreignKey: 'userId', as: 'author' });

Recipe.belongsToMany(Ingredient, {
    through: RecipeIngredient,
    foreignKey: 'recipeId',
    otherKey: 'ingredientId',
    as: 'ingredients',
});
Ingredient.belongsToMany(Recipe, {
    through: RecipeIngredient,
    foreignKey: 'ingredientId',
    otherKey: 'recipeId',
    as: 'recipes',
});

User.hasMany(ShoppingList, { foreignKey: 'userId', onDelete: 'CASCADE' });
ShoppingList.belongsTo(User, { foreignKey: 'userId', as: 'owner' });

ShoppingList.hasMany(ShoppingListItem, {
    foreignKey: 'shoppingListId',
    as: 'items',
    onDelete: 'CASCADE',
});
ShoppingListItem.belongsTo(ShoppingList, { foreignKey: 'shoppingListId' });

Ingredient.hasMany(ShoppingListItem, { foreignKey: 'ingredientId' });
ShoppingListItem.belongsTo(Ingredient, {
    foreignKey: 'ingredientId',
    as: 'ingredient',
});

module.exports = {
    sequelize,
    User,
    Ingredient,
    Recipe,
    RecipeIngredient,
    ShoppingList,
    ShoppingListItem,
};