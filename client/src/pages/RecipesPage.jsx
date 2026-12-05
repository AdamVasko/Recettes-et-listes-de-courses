import { useEffect, useState } from 'react';
import { DataList } from '../components/DataList';
import { api } from '../services/api';

export function RecipesPage() {
    const [recipes, setRecipes] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/recipes')
            .then(setRecipes)
            .catch((requestError) => setError(requestError.message));
    }, []);

    return (
        <section className="card">
            <div className="page-header">
                <div>
                    <h1>Recettes publiques</h1>
                    <p className="page-subtitle">
                        Parcourez les recettes partagées et leurs ingrédients associés.
                    </p>
                </div>
            </div>

            {error && <p role="alert">{error}</p>}
            {!error && recipes === null && (
                <p className="status-text">Chargement…</p>
            )}

            {recipes !== null && (
                <DataList
                    items={recipes}
                    placeholder="Rechercher une recette..."
                    getLabel={(recipe) => recipe.title}
                    renderItem={(recipe) => (
                        <article className="recipe-card">
                            <div className="recipe-card-header">
                                <h2>{recipe.title}</h2>
                                {recipe.prepTime != null && (
                                    <span className="pill pill-primary">
                                        {recipe.prepTime} min
                                    </span>
                                )}
                            </div>

                            {recipe.description && (
                                <p className="recipe-description">
                                    {recipe.description}
                                </p>
                            )}

                            {recipe.ingredients.length > 0 && (
                                <div>
                                    <h3 className="recipe-section-label">
                                        Ingrédients
                                    </h3>
                                    <ul className="ingredient-chips">
                                        {recipe.ingredients.map((ingredient) => (
                                            <li key={ingredient.id}>
                                                <strong>{ingredient.name}</strong>
                                                {' · '}
                                                {ingredient.RecipeIngredient.quantity}
                                                {' '}
                                                {ingredient.unit}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </article>
                    )}
                />
            )}
        </section>
    );
}