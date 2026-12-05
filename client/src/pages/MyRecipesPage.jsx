import { useEffect, useState } from 'react';
import { ConfirmModal } from '../components/ConfirmModal';
import { DataList } from '../components/DataList';
import { api } from '../services/api';

export function MyRecipesPage() {
    const [recipes, setRecipes] = useState(null);
    const [ingredients, setIngredients] = useState([]);
    const [editing, setEditing] = useState(null);
    const [toDelete, setToDelete] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [saveError, setSaveError] = useState('');
    const [deleteError, setDeleteError] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        Promise.all([api.get('/recipes/mine'), api.get('/ingredients')])
            .then(([ownRecipes, catalog]) => {
                setRecipes(ownRecipes);
                setIngredients(catalog);
            })
            .catch((error) => setLoadError(error.message));
    }, []);

    const quantities = new Map(
        editing?.ingredients.map((ingredient) => [
            ingredient.id,
            ingredient.RecipeIngredient.quantity,
        ]) ?? [],
    );

    function selectRecipe(recipe) {
        setSaveError('');
        setEditing(recipe);
    }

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

        const payload = {
            title: fields.get('title'),
            description: fields.get('description'),
            instructions: fields.get('instructions'),
            prepTime: prepTime === '' ? null : Number(prepTime),
            isPublic: fields.has('isPublic'),
            ingredients: selectedIngredients,
        };

        setSaveError('');
        setBusy(true);

        try {
            if (editing) {
                const updated = await api.put(`/recipes/${editing.id}`, payload);
                setRecipes((current) =>
                    current.map((recipe) => recipe.id === updated.id ? updated : recipe),
                );
                setEditing(null);
            } else {
                const created = await api.post('/recipes', payload);
                setRecipes((current) => [...current, created]);
                form.reset();
            }
        } catch (error) {
            setSaveError(error.message);
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete() {
        const recipe = toDelete;
        setToDelete(null);
        setDeleteError('');
        setBusy(true);

        try {
            await api.delete(`/recipes/${recipe.id}`);
            setRecipes((current) => current.filter((item) => item.id !== recipe.id));
            if (editing?.id === recipe.id) selectRecipe(null);
        } catch (error) {
            setDeleteError(error.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="card">
            <h1>Mes recettes</h1>

            {loadError && <p role="alert">{loadError}</p>}
            {!loadError && recipes === null && <p>Chargement…</p>}

            {recipes !== null && (
                <>
                    <h2>{editing ? `Modifier ${editing.title}` : 'Créer une recette'}</h2>

                    <form key={editing?.id ?? 'new'} onSubmit={handleSubmit}>
                        <fieldset disabled={busy}>
                            <p>
                                <label>
                                    Titre
                                    <input
                                        name="title"
                                        required
                                        maxLength={255}
                                        defaultValue={editing?.title ?? ''}
                                    />
                                </label>
                            </p>

                            <p>
                                <label>
                                    Description
                                    <textarea
                                        name="description"
                                        defaultValue={editing?.description ?? ''}
                                    />
                                </label>
                            </p>

                            <p>
                                <label>
                                    Instructions
                                    <textarea
                                        name="instructions"
                                        required
                                        defaultValue={editing?.instructions ?? ''}
                                    />
                                </label>
                            </p>

                            <p>
                                <label>
                                    Temps de préparation en minutes
                                    <input
                                        name="prepTime"
                                        type="number"
                                        min="1"
                                        step="1"
                                        defaultValue={editing?.prepTime ?? ''}
                                    />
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
                                            defaultValue={quantities.get(ingredient.id) ?? ''}
                                        />
                                    </label>
                                </p>
                            ))}

                            <p>
                                <label>
                                    <input
                                        name="isPublic"
                                        type="checkbox"
                                        defaultChecked={editing?.isPublic ?? false}
                                    />
                                    Rendre la recette publique
                                </label>
                            </p>

                            <button type="submit" className="btn btn-primary">
                                {editing ? 'Enregistrer les modifications' : 'Créer la recette'}
                            </button>

                            {editing && (
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => selectRecipe(null)}
                                >
                                    Annuler
                                </button>
                            )}
                        </fieldset>

                        {saveError && <p role="alert">{saveError}</p>}
                    </form>

                    <h2>Mes recettes enregistrées</h2>

                    {deleteError && <p role="alert">{deleteError}</p>}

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

                                    <h4>Instructions</h4>
                                    <p>{recipe.instructions}</p>

                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        disabled={busy}
                                        onClick={() => {
                                            selectRecipe(recipe);
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}
                                    >
                                        Modifier
                                    </button>

                                    <button
                                        type="button"
                                        className="btn btn-danger"
                                        disabled={busy}
                                        onClick={() => setToDelete(recipe)}
                                    >
                                        Supprimer
                                    </button>
                                </article>
                            )}
                        />
                    )}
                </>
            )}

            <ConfirmModal
                isOpen={toDelete !== null}
                title="Supprimer la recette"
                message={`Supprimer définitivement « ${toDelete?.title ?? ''} » ?`}
                confirmLabel="Supprimer"
                isDanger
                onConfirm={handleDelete}
                onCancel={() => setToDelete(null)}
            />
        </section>
    );
}