import { useEffect, useState } from 'react';
import { DataList } from '../components/DataList';
import { api } from '../services/api';

export function MyRecipesPage() {
    const [recipes, setRecipes] = useState(null);
    const [ingredients, setIngredients] = useState([]);
    const [loadError, setLoadError] = useState('');
    const [saveError, setSaveError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        Promise.all([api.get('/recipes/mine'), api.get('/ingredients')])
            .then(([ownRecipes, catalog]) => {
                setRecipes(ownRecipes);
                setIngredients(catalog);
            })
            .catch((error) => setLoadError(error.message));
    }, []);

    async function handleSubmit(event) {
        event.preventDefault();

        const form = event.currentTarget;
        const fields = new FormData(form);
        const prepTime = fields.get('prepTime');

        const selectedIngredients = ingredients.flatMap((ingredient) => {
            const quantity = fields.get(`quantity-${ingredient.id}`);

            return quantity === ''
                ? []
                : [{ ingredientId: ingredient.id, quantity: Number(quantity) }];
        });

        if (selectedIngredients.length === 0) {
            setSaveError('Renseigne la quantité d’au moins un ingrédient.');
            return;
        }

        setSaveError('');
        setSaving(true);

        try {
            const recipe = await api.post('/recipes', {
                title: fields.get('title'),
                description: fields.get('description'),
                instructions: fields.get('instructions'),
                prepTime: prepTime === '' ? null : Number(prepTime),
                isPublic: fields.has('isPublic'),
                ingredients: selectedIngredients,
            });

            setRecipes((current) => [...current, recipe]);
            form.reset();
        } catch (error) {
            setSaveError(error.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="card">
            <h1>Mes recettes</h1>

            {loadError && <p role="alert">{loadError}</p>}
            {!loadError && recipes === null && <p>Chargement…</p>}

            {recipes !== null && (
                <>
                    <h2>Créer une recette</h2>

                    <form onSubmit={handleSubmit}>
                        <fieldset disabled={saving}>
                            <p>
                                <label>
                                    Titre
                                    <input name="title" required maxLength={255} />
                                </label>
                            </p>

                            <p>
                                <label>
                                    Description
                                    <textarea name="description" />
                                </label>
                            </p>

                            <p>
                                <label>
                                    Instructions
                                    <textarea name="instructions" required />
                                </label>
                            </p>

                            <p>
                                <label>
                                    Temps de préparation en minutes
                                    <input name="prepTime" type="number" min="1" step="1" />
                                </label>
                            </p>

                            <h3>Ingrédients</h3>
                            <p>Renseigne la quantité des ingrédients utilisés.</p>

                            {ingredients.map((ingredient) => (
                                <p key={ingredient.id}>
                                    <label>
                                        {ingredient.name} ({ingredient.unit})
                                        <input
                                            name={`quantity-${ingredient.id}`}
                                            type="number"
                                            min="0.01"
                                            step="any"
                                        />
                                    </label>
                                </p>
                            ))}

                            <p>
                                <label>
                                    <input name="isPublic" type="checkbox" />
                                    Rendre la recette publique
                                </label>
                            </p>

                            <button type="submit" className="btn btn-primary">
                                {saving ? 'Enregistrement…' : 'Créer la recette'}
                            </button>
                        </fieldset>

                        {saveError && <p role="alert">{saveError}</p>}
                    </form>

                    <h2>Mes recettes enregistrées</h2>

                    {recipes.length === 0 ? (
                        <p>Tu n’as encore créé aucune recette.</p>
                    ) : (
                        <DataList
                            items={recipes}
                            getLabel={(recipe) => recipe.title}
                            renderItem={(recipe) => (
                                <article>
                                    <h3>{recipe.title}</h3>
                                    <p>{recipe.isPublic ? 'Publique' : 'Privée'}</p>
                                    {recipe.description && <p>{recipe.description}</p>}

                                    {recipe.prepTime != null && (
                                        <p>Préparation en {recipe.prepTime} min</p>
                                    )}

                                    {recipe.ingredients.length > 0 && (
                                        <>
                                            <h4>Ingrédients</h4>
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

                                    <h4>Instructions</h4>
                                    <p>{recipe.instructions}</p>
                                </article>
                            )}
                        />
                    )}
                </>
            )}
        </section>
    );
}