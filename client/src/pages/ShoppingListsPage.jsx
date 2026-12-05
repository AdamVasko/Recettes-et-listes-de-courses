import { useEffect, useState } from 'react';
import { ConfirmModal } from '../components/ConfirmModal';
import { api } from '../services/api';

export function ShoppingListsPage() {
    const [lists, setLists] = useState(null);
    const [ingredients, setIngredients] = useState([]);
    const [recipes, setRecipes] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [toDelete, setToDelete] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        Promise.all([
            api.get('/shopping-lists'),
            api.get('/ingredients'),
            api.get('/recipes'),
            api.get('/recipes/mine'),
        ])
            .then(([ownLists, catalog, publicRecipes, ownRecipes]) => {
                setLists(ownLists);
                setIngredients(catalog);
                setRecipes([
                    ...new Map(
                        [...publicRecipes, ...ownRecipes].map((recipe) => [
                            recipe.id,
                            recipe,
                        ]),
                    ).values(),
                ]);
            })
            .catch((loadError) => setError(loadError.message));
    }, []);

    const selectedList = lists?.find((list) => list.id === selectedId);

    async function refreshLists() {
        const updatedLists = await api.get('/shopping-lists');
        setLists(updatedLists);
    }

    async function handleCreate(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const name = new FormData(form).get('name').trim();

        setError('');
        setBusy(true);

        try {
            const created = await api.post('/shopping-lists', { name });
            setLists((current) => [...current, { ...created, items: [] }]);
            setSelectedId(created.id);
            form.reset();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    async function handleAddItem(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = new FormData(form);
        const ingredientId = fields.get('ingredientId');
        const payload = { quantity: Number(fields.get('quantity')) };

        if (ingredientId) {
            payload.ingredientId = Number(ingredientId);
        } else {
            payload.customName = fields.get('customName');
            payload.unit = fields.get('unit');
        }

        setError('');
        setBusy(true);

        try {
            await api.post(`/shopping-lists/${selectedList.id}/items`, payload);
            await refreshLists();
            form.reset();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    async function handleToggle(item) {
        setError('');
        setBusy(true);

        try {
            await api.patch(
                `/shopping-lists/${selectedList.id}/items/${item.id}`,
                { isChecked: !item.isChecked },
            );
            await refreshLists();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    async function handleQuantity(event, item) {
        event.preventDefault();
        const quantity = Number(
            new FormData(event.currentTarget).get('quantity'),
        );

        setError('');
        setBusy(true);

        try {
            await api.patch(
                `/shopping-lists/${selectedList.id}/items/${item.id}`,
                { quantity },
            );
            await refreshLists();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    async function handleImport(event) {
        event.preventDefault();
        const recipeId = new FormData(event.currentTarget).get('recipeId');

        if (!recipeId) {
            setError('Choisis une recette à importer.');
            return;
        }

        setError('');
        setBusy(true);

        try {
            await api.post(
                `/shopping-lists/${selectedList.id}/import-recipe/${recipeId}`,
                {},
            );
            await refreshLists();
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete() {
        const target = toDelete;
        setToDelete(null);
        setError('');
        setBusy(true);

        try {
            if (target.type === 'list') {
                await api.delete(`/shopping-lists/${target.list.id}`);
                setLists((current) =>
                    current.filter((list) => list.id !== target.list.id),
                );
                if (selectedId === target.list.id) setSelectedId(null);
            } else {
                await api.delete(
                    `/shopping-lists/${target.listId}/items/${target.item.id}`,
                );
                await refreshLists();
            }
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    if (lists === null) {
        return (
            <section className="card">
                <div className="page-header">
                    <h1>Mes listes de courses</h1>
                </div>
                {error ? (
                    <p role="alert">{error}</p>
                ) : (
                    <p className="status-text">Chargement…</p>
                )}
            </section>
        );
    }

    const checkedCount =
        selectedList?.items?.filter((item) => item.isChecked).length ?? 0;
    const totalCount = selectedList?.items?.length ?? 0;

    return (
        <section className="card">
            <div className="page-header">
                <div>
                    <h1>
                        {selectedList
                            ? selectedList.name
                            : 'Mes listes de courses'}
                    </h1>
                    <p className="page-subtitle">
                        {selectedList
                            ? `${checkedCount} sur ${totalCount} article(s) cochés`
                            : 'Organisez vos courses privées et importez directement vos recettes.'}
                    </p>
                </div>

                {selectedList && (
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setSelectedId(null)}
                    >
                        Retour à mes listes
                    </button>
                )}
            </div>

            {error && <p role="alert">{error}</p>}

            {!selectedList ? (
                <>
                    <div className="form-panel">
                        <form onSubmit={handleCreate}>
                            <fieldset disabled={busy} className="inline-form">
                                <div className="form-group">
                                    <label htmlFor="new-list-name">
                                        Nouvelle liste de courses
                                    </label>
                                    <input
                                        id="new-list-name"
                                        name="name"
                                        placeholder="Ex. Courses de la semaine"
                                        maxLength={255}
                                        required
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                >
                                    Créer une liste
                                </button>
                            </fieldset>
                        </form>
                    </div>

                    {lists.length === 0 ? (
                        <p className="empty-state">
                            Tu n’as pas encore de liste de courses.
                        </p>
                    ) : (
                        <div className="datalist-grid">
                            {lists.map((list) => {
                                const count = list.items?.length ?? 0;
                                const done =
                                    list.items?.filter((item) => item.isChecked)
                                        .length ?? 0;

                                return (
                                    <article
                                        key={list.id}
                                        className="recipe-card"
                                    >
                                        <div className="recipe-card-header">
                                            <h2>{list.name}</h2>
                                            <span className="pill pill-sage">
                                                {count} article
                                                {count > 1 ? 's' : ''}
                                            </span>
                                        </div>

                                        <p className="recipe-description">
                                            {count === 0
                                                ? 'Liste vide pour le moment.'
                                                : `${done} sur ${count} coché(s).`}
                                        </p>

                                        <div className="recipe-card-footer">
                                            <button
                                                type="button"
                                                className="btn btn-primary btn-sm"
                                                onClick={() =>
                                                    setSelectedId(list.id)
                                                }
                                            >
                                                Ouvrir
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-danger btn-sm"
                                                disabled={busy}
                                                onClick={() =>
                                                    setToDelete({
                                                        type: 'list',
                                                        list,
                                                    })
                                                }
                                            >
                                                Supprimer
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </>
            ) : (
                <>
                    <div className="shopping-detail-panels">
                        <div className="form-panel">
                            <h3>Ajouter un article</h3>
                            <form onSubmit={handleAddItem}>
                                <fieldset disabled={busy}>
                                    <div className="form-grid">
                                        <div className="form-group">
                                            <label htmlFor="item-ingredient">
                                                Ingrédient du catalogue
                                            </label>
                                            <select
                                                id="item-ingredient"
                                                name="ingredientId"
                                                defaultValue=""
                                            >
                                                <option value="">
                                                    Article saisi librement
                                                </option>
                                                {ingredients.map(
                                                    (ingredient) => (
                                                        <option
                                                            key={ingredient.id}
                                                            value={ingredient.id}
                                                        >
                                                            {ingredient.name} (
                                                            {ingredient.unit})
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="item-qty">
                                                Quantité
                                            </label>
                                            <input
                                                id="item-qty"
                                                name="quantity"
                                                type="number"
                                                min="0.01"
                                                step="any"
                                                defaultValue="1"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="item-custom">
                                                Nom (si article libre)
                                            </label>
                                            <input
                                                id="item-custom"
                                                name="customName"
                                                placeholder="Ex. Pain complet"
                                                maxLength={255}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="item-unit">
                                                Unité (si article libre)
                                            </label>
                                            <input
                                                id="item-unit"
                                                name="unit"
                                                placeholder="Ex. pièce, g..."
                                            />
                                        </div>
                                    </div>

                                    <div
                                        className="actions-cell"
                                        style={{ marginTop: '1rem' }}
                                    >
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                        >
                                            Ajouter l’article
                                        </button>
                                    </div>
                                </fieldset>
                            </form>
                        </div>

                        <div className="form-panel">
                            <h3>Importer une recette</h3>
                            <p
                                className="page-subtitle"
                                style={{ marginBottom: '1rem' }}
                            >
                                Ajoute automatiquement tous les ingrédients
                                d’une recette dans cette liste.
                            </p>
                            <form onSubmit={handleImport}>
                                <fieldset disabled={busy}>
                                    <div className="form-group">
                                        <label htmlFor="import-recipe">
                                            Recette
                                        </label>
                                        <select
                                            id="import-recipe"
                                            name="recipeId"
                                            defaultValue=""
                                            required
                                        >
                                            <option value="">
                                                Choisir une recette
                                            </option>
                                            {recipes.map((recipe) => (
                                                <option
                                                    key={recipe.id}
                                                    value={recipe.id}
                                                >
                                                    {recipe.title}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-secondary"
                                    >
                                        Importer les ingrédients
                                    </button>
                                </fieldset>
                            </form>
                        </div>
                    </div>

                    <h2>Articles</h2>
                    {selectedList.items?.length ? (
                        <div className="datalist-stack">
                            {selectedList.items.map((item) => (
                                <article
                                    key={item.id}
                                    className={`shopping-item ${
                                        item.isChecked ? 'is-checked' : ''
                                    }`}
                                >
                                    <label className="shopping-item-check">
                                        <input
                                            type="checkbox"
                                            checked={item.isChecked}
                                            disabled={busy}
                                            onChange={() =>
                                                handleToggle(item)
                                            }
                                        />
                                        <span className="shopping-item-name">
                                            {item.ingredient?.name ??
                                                item.customName}
                                        </span>
                                    </label>

                                    <div className="shopping-item-controls">
                                        <form
                                            className="quantity-form"
                                            onSubmit={(event) =>
                                                handleQuantity(event, item)
                                            }
                                        >
                                            <input
                                                name="quantity"
                                                type="number"
                                                min="0.01"
                                                step="any"
                                                defaultValue={item.quantity}
                                                required
                                            />
                                            <span className="quantity-unit">
                                                {item.unit ??
                                                    item.ingredient?.unit ??
                                                    ''}
                                            </span>
                                            <button
                                                type="submit"
                                                className="btn btn-secondary btn-sm"
                                                disabled={busy}
                                            >
                                                Mettre à jour
                                            </button>
                                        </form>

                                        <button
                                            type="button"
                                            className="btn btn-danger btn-sm"
                                            disabled={busy}
                                            onClick={() =>
                                                setToDelete({
                                                    type: 'item',
                                                    listId: selectedList.id,
                                                    item,
                                                })
                                            }
                                        >
                                            Supprimer
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <p className="empty-state">
                            Cette liste ne contient pas encore d’articles.
                        </p>
                    )}
                </>
            )}

            <ConfirmModal
                isOpen={toDelete !== null}
                title={
                    toDelete?.type === 'item'
                        ? 'Supprimer l’article'
                        : 'Supprimer la liste'
                }
                message={
                    toDelete?.type === 'item'
                        ? `Supprimer « ${
                              toDelete.item.customName ??
                              toDelete.item.ingredient?.name ??
                              'cet article'
                          } » ?`
                        : `Supprimer définitivement « ${
                              toDelete?.list.name ?? ''
                          } » ?`
                }
                confirmLabel="Supprimer"
                isDanger
                onConfirm={handleDelete}
                onCancel={() => setToDelete(null)}
            />
        </section>
    );
}