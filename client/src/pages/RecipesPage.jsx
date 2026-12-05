import { useEffect, useState } from 'react';
import { DataList } from '../components/DataList';
import { api } from '../services/api';

export function RecipesPage() {
    const [recipes, setRecipes] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/recipes')
            .then(setRecipes)
            .catch((err) => setError(err.message));
    }, []);

    return (
        <section className="card">
            <h1>Recettes publiques</h1>

            {error && <p role="alert">{error}</p>}
            {!error && recipes === null && <p>Chargement…</p>}

            {recipes !== null && (
                <DataList
                    items={recipes}
                    getLabel={(recipe) => recipe.title}
                    renderItem={(recipe) => (
                        <article>
                            <h2>{recipe.title}</h2>
                            {recipe.description && <p>{recipe.description}</p>}

                            {recipe.prepTime != null && (
                                <p>Préparation en {recipe.prepTime} min</p>
                            )}

                            {recipe.ingredients.length > 0 && (
                                <>
                                    <h3>Ingrédients</h3>
                                    <ul>
                                        {recipe.ingredients.map((ingredient) => (
                                            <li key={ingredient.id}>
                                                {ingredient.name} —{' '}
                                                {ingredient.RecipeIngredient.quantity}{' '}
                                                {ingredient.unit}
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            )}
                        </article>
                    )}
                />
            )}
        </section>
    );
}