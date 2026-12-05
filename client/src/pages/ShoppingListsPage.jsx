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
        const quantity = Number(new FormData(event.currentTarget).get('quantity'));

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
                <h1>Mes listes de courses</h1>
                {error ? <p role="alert">{error}</p> : <p>Chargement…</p>}
            </section>
        );
    }

    return (
        <section className="card">
            <h1>Mes listes de courses</h1>
            {error && <p role="alert">{error}</p>}

            {!selectedList ? (
                <>
                    <form onSubmit={handleCreate}>
                        <fieldset disabled={busy}>
                            <label>
                                Nom de la nouvelle liste
                                <input name="name" maxLength={255} required />
                            </label>
                            <button type="submit" className="btn btn-primary">
                                Créer une liste
                            </button>
                        </fieldset>
                    </form>

                    {lists.length === 0 ? (
                        <p>Tu n’as pas encore de liste de courses.</p>
                    ) : (
                        lists.map((list) => (
                            <article key={list.id}>
                                <h2>{list.name}</h2>
                                <p>{list.items?.length ?? 0} article(s)</p>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => setSelectedId(list.id)}
                                >
                                    Ouvrir
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    disabled={busy}
                                    onClick={() => setToDelete({ type: 'list', list })}
                                >
                                    Supprimer
                                </button>
                            </article>
                        ))
                    )}
                </>
            ) : (
                <>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setSelectedId(null)}
                    >
                        Retour à mes listes
                    </button>

                    <h2>{selectedList.name}</h2>

                    <h3>Ajouter un article</h3>
                    <form onSubmit={handleAddItem}>
                        <fieldset disabled={busy}>
                            <label>
                                Ingrédient du catalogue (facultatif)
                                <select name="ingredientId" defaultValue="">
                                    <option value="">Article saisi librement</option>
                                    {ingredients.map((ingredient) => (
                                        <option key={ingredient.id} value={ingredient.id}>
                                            {ingredient.name} ({ingredient.unit})
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                Nom si article libre
                                <input name="customName" maxLength={255} />
                            </label>
                            <label>
                                Unité si article libre
                                <input name="unit" />
                            </label>
                            <label>
                                Quantité
                                <input
                                    name="quantity"
                                    type="number"
                                    min="0.01"
                                    step="any"
                                    defaultValue="1"
                                    required
                                />
                            </label>
                            <button type="submit" className="btn btn-primary">
                                Ajouter
                            </button>
                        </fieldset>
                    </form>

                    <h3>Importer les ingrédients d’une recette</h3>
                    <form onSubmit={handleImport}>
                        <fieldset disabled={busy}>
                            <select name="recipeId" defaultValue="" required>
                                <option value="">Choisir une recette</option>
                                {recipes.map((recipe) => (
                                    <option key={recipe.id} value={recipe.id}>
                                        {recipe.title}
                                    </option>
                                ))}
                            </select>
                            <button type="submit" className="btn btn-secondary">
                                Importer
                            </button>
                        </fieldset>
                    </form>

                    <h3>Articles</h3>
                    {selectedList.items?.length ? (
                        selectedList.items.map((item) => (
                            <article key={item.id}>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={item.isChecked}
                                        disabled={busy}
                                        onChange={() => handleToggle(item)}
                                    />
                                    {item.ingredient?.name ?? item.customName}
                                </label>

                                <form onSubmit={(event) => handleQuantity(event, item)}>
                                    <input
                                        name="quantity"
                                        type="number"
                                        min="0.01"
                                        step="any"
                                        defaultValue={item.quantity}
                                        required
                                    />
                                    <span>
                                        {item.unit ?? item.ingredient?.unit ?? ''}
                                    </span>
                                    <button
                                        type="submit"
                                        className="btn btn-secondary"
                                        disabled={busy}
                                    >
                                        Modifier la quantité
                                    </button>
                                </form>

                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    disabled={busy}
                                    onClick={() =>
                                        setToDelete({
                                            type: 'item',
                                            listId: selectedList.id,
                                            item,
                                        })
                                    }
                                >
                                    Supprimer l’article
                                </button>
                            </article>
                        ))
                    ) : (
                        <p>Cette liste ne contient pas encore d’articles.</p>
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
                        ? `Supprimer « ${toDelete.item.customName ?? toDelete.item.ingredient?.name ?? 'cet article'} » ?`
                        : `Supprimer définitivement « ${toDelete?.list.name ?? ''} » ?`
                }
                confirmLabel="Supprimer"
                isDanger
                onConfirm={handleDelete}
                onCancel={() => setToDelete(null)}
            />
        </section>
    );
}