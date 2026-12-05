import { useEffect, useState } from 'react';
import { DataList } from '../components/DataList';
import { api } from '../services/api';

export function MyRecipesPage() {
    const [recipes, setRecipes] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/recipes/mine')
            .then(setRecipes)
            .catch((err) => setError(err.message));
    }, []);

    return (
        <section className="card">
            <h1>Mes recettes</h1>

            {error && <p role="alert">{error}</p>}
            {!error && recipes === null && <p>Chargement…</p>}
            {recipes?.length === 0 && <p>Tu n’as encore créé aucune recette.</p>}

            {recipes?.length > 0 && (
                <DataList
                    items={recipes}
                    getLabel={(recipe) => recipe.title}
                    renderItem={(recipe) => (
                        <article>
                            <h2>{recipe.title}</h2>
                            <p>{recipe.isPublic ? 'Publique' : 'Privée'}</p>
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

                            <h3>Instructions</h3>
                            <p>{recipe.instructions}</p>
                        </article>
                    )}
                />
            )}
        </section>
    );
}