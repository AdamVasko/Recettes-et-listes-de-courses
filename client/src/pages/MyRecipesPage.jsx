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
                    current.map((recipe) =>
                        recipe.id === updated.id ? updated : recipe,
                    ),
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
            setRecipes((current) =>
                current.filter((item) => item.id !== recipe.id),
            );
            if (editing?.id === recipe.id) selectRecipe(null);
        } catch (error) {
            setDeleteError(error.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="card">
            <div className="page-header">
                <div>
                    <h1>Mes recettes</h1>
                    <p className="page-subtitle">
                        Créez vos recettes personnelles et choisissez celles que
                        vous partagez.
                    </p>
                </div>
            </div>

            {loadError && <p role="alert">{loadError}</p>}
            {!loadError && recipes === null && (
                <p className="status-text">Chargement…</p>
            )}

            {recipes !== null && (
                <>
                    <div className="form-panel">
                        <h2>
                            {editing
                                ? `Modifier « ${editing.title} »`
                                : 'Créer une recette'}
                        </h2>

                        <form
                            key={editing?.id ?? 'new'}
                            onSubmit={handleSubmit}
                        >
                            <fieldset disabled={busy}>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="recipe-title">Titre</label>
                                        <input
                                            id="recipe-title"
                                            name="title"
                                            required
                                            maxLength={255}
                                            defaultValue={editing?.title ?? ''}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="recipe-prep">
                                            Temps de préparation (min)
                                        </label>
                                        <input
                                            id="recipe-prep"
                                            name="prepTime"
                                            type="number"
                                            min="1"
                                            step="1"
                                            defaultValue={editing?.prepTime ?? ''}
                                        />
                                    </div>
                                </div>

                                <div
                                    className="form-grid section-divider"
                                    style={{
                                        marginTop: '1rem',
                                        marginBottom: '1rem',
                                    }}
                                >
                                    <div className="form-group">
                                        <label htmlFor="recipe-desc">
                                            Description
                                        </label>
                                        <textarea
                                            id="recipe-desc"
                                            name="description"
                                            defaultValue={
                                                editing?.description ?? ''
                                            }
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="recipe-instructions">
                                            Instructions
                                        </label>
                                        <textarea
                                            id="recipe-instructions"
                                            name="instructions"
                                            required
                                            defaultValue={
                                                editing?.instructions ?? ''
                                            }
                                        />
                                    </div>
                                </div>

                                <h3>Ingrédients</h3>
                                <p className="page-subtitle">
                                    Renseigne la quantité des ingrédients utilisés
                                    dans cette recette.
                                </p>

                                <div className="ingredient-inputs-grid">
                                    {ingredients.map((ingredient) => (
                                        <label
                                            key={ingredient.id}
                                            className="ingredient-input-card"
                                        >
                                            <span>
                                                {ingredient.name} ({ingredient.unit})
                                            </span>
                                            <input
                                                name={`quantity-${ingredient.id}`}
                                                type="number"
                                                min="0.01"
                                                step="any"
                                                placeholder="0"
                                                defaultValue={
                                                    quantities.get(ingredient.id) ??
                                                    ''
                                                }
                                            />
                                        </label>
                                    ))}
                                </div>

                                <label className="checkbox-row">
                                    <input
                                        name="isPublic"
                                        type="checkbox"
                                        defaultChecked={editing?.isPublic ?? false}
                                    />
                                    Rendre la recette publique
                                </label>

                                <div className="actions-cell">
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                    >
                                        {editing
                                            ? 'Enregistrer les modifications'
                                            : 'Créer la recette'}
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
                                </div>
                            </fieldset>

                            {saveError && (
                                <p
                                    role="alert"
                                    style={{
                                        marginTop: '1rem',
                                        marginBottom: 0,
                                    }}
                                >
                                    {saveError}
                                </p>
                            )}
                        </form>
                    </div>

                    <h2 className="section-divider">
                        Mes recettes enregistrées
                    </h2>

                    {deleteError && <p role="alert">{deleteError}</p>}

                    {recipes.length === 0 ? (
                        <p className="empty-state">
                            Tu n’as encore créé aucune recette.
                        </p>
                    ) : (
                        <DataList
                            items={recipes}
                            placeholder="Filtrer mes recettes..."
                            getLabel={(recipe) => recipe.title}
                            renderItem={(recipe) => (
                                <article className="recipe-card">
                                    <div className="recipe-card-header">
                                        <h3>{recipe.title}</h3>
                                        <span
                                            className={`pill ${
                                                recipe.isPublic
                                                    ? 'pill-sage'
                                                    : 'pill-neutral'
                                            }`}
                                        >
                                            {recipe.isPublic
                                                ? 'Publique'
                                                : 'Privée'}
                                        </span>
                                    </div>

                                    {recipe.prepTime != null && (
                                        <div className="recipe-meta">
                                            <span className="pill pill-primary">
                                                Préparation : {recipe.prepTime} min
                                            </span>
                                        </div>
                                    )}

                                    {recipe.description && (
                                        <p className="recipe-description">
                                            {recipe.description}
                                        </p>
                                    )}

                                    <div>
                                        <h4 className="recipe-section-label">
                                            Ingrédients
                                        </h4>
                                        <ul className="ingredient-chips">
                                            {recipe.ingredients.map(
                                                (ingredient) => (
                                                    <li key={ingredient.id}>
                                                        <strong>
                                                            {ingredient.name}
                                                        </strong>
                                                        {' · '}
                                                        {
                                                            ingredient
                                                                .RecipeIngredient
                                                                .quantity
                                                        }{' '}
                                                        {ingredient.unit}
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    </div>

                                    <div>
                                        <h4 className="recipe-section-label">
                                            Instructions
                                        </h4>
                                        <p className="recipe-instructions">
                                            {recipe.instructions}
                                        </p>
                                    </div>

                                    <div className="recipe-card-footer">
                                        <button
                                            type="button"
                                            className="btn btn-secondary btn-sm"
                                            disabled={busy}
                                            onClick={() => {
                                                selectRecipe(recipe);
                                                window.scrollTo({
                                                    top: 0,
                                                    behavior: 'smooth',
                                                });
                                            }}
                                        >
                                            Modifier
                                        </button>

                                        <button
                                            type="button"
                                            className="btn btn-danger btn-sm"
                                            disabled={busy}
                                            onClick={() => setToDelete(recipe)}
                                        >
                                            Supprimer
                                        </button>
                                    </div>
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