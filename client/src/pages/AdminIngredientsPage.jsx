import { useEffect, useState } from 'react';
import { ConfirmModal } from '../components/ConfirmModal';
import { DataList } from '../components/DataList';
import { api } from '../services/api';

export function AdminIngredientsPage() {
    const [ingredients, setIngredients] = useState(null);
    const [editing, setEditing] = useState(null);
    const [toDelete, setToDelete] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        api.get('/ingredients')
            .then(setIngredients)
            .catch((requestError) => setError(requestError.message));
    }, []);

    function selectIngredient(ingredient) {
        setError('');
        setEditing(ingredient);
    }

    async function handleSubmit(event) {
        event.preventDefault();

        const form = event.currentTarget;
        const fields = new FormData(form);
        const data = {
            name: fields.get('name'),
            unit: fields.get('unit'),
            category: fields.get('category'),
        };

        setError('');
        setBusy(true);

        try {
            if (editing) {
                const updated = await api.put(
                    `/ingredients/${editing.id}`,
                    data,
                );
                setIngredients((current) =>
                    current.map((item) =>
                        item.id === updated.id ? updated : item,
                    ),
                );
                setEditing(null);
            } else {
                const created = await api.post('/ingredients', data);
                setIngredients((current) => [...current, created]);
                form.reset();
            }
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    async function handleDelete() {
        const id = toDelete.id;
        setToDelete(null);
        setError('');
        setBusy(true);

        try {
            await api.delete(`/ingredients/${id}`);
            setIngredients((current) =>
                current.filter((item) => item.id !== id),
            );
            if (editing?.id === id) setEditing(null);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="card">
            <div className="page-header">
                <div>
                    <h1>Gestion des ingrédients</h1>
                    <p className="page-subtitle">
                        Ajoutez ou mettez à jour les ingrédients partagés sur
                        toute la plateforme.
                    </p>
                </div>
            </div>

            {error && <p role="alert">{error}</p>}
            {ingredients === null && !error && (
                <p className="status-text">Chargement…</p>
            )}

            {ingredients !== null && (
                <>
                    <div className="form-panel">
                        <h2>
                            {editing
                                ? `Modifier « ${editing.name} »`
                                : 'Ajouter un ingrédient'}
                        </h2>

                        <form
                            key={editing?.id ?? 'new'}
                            onSubmit={handleSubmit}
                        >
                            <fieldset disabled={busy}>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="ing-name">Nom</label>
                                        <input
                                            id="ing-name"
                                            name="name"
                                            required
                                            maxLength={255}
                                            defaultValue={editing?.name ?? ''}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="ing-unit">Unité</label>
                                        <input
                                            id="ing-unit"
                                            name="unit"
                                            required
                                            maxLength={255}
                                            defaultValue={editing?.unit ?? 'g'}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="ing-category">
                                            Catégorie
                                        </label>
                                        <input
                                            id="ing-category"
                                            name="category"
                                            required
                                            maxLength={255}
                                            defaultValue={
                                                editing?.category ?? 'Autre'
                                            }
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
                                        {editing ? 'Enregistrer' : 'Ajouter'}
                                    </button>

                                    {editing && (
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            onClick={() => selectIngredient(null)}
                                        >
                                            Annuler
                                        </button>
                                    )}
                                </div>
                            </fieldset>
                        </form>
                    </div>

                    <h2 className="section-divider">Catalogue</h2>

                    <DataList
                        items={ingredients}
                        layout="list"
                        placeholder="Filtrer le catalogue..."
                        getLabel={(item) =>
                            `${item.name} ${item.category}`
                        }
                        renderItem={(item) => (
                            <div className="list-row-card">
                                <div className="recipe-meta">
                                    <strong>{item.name}</strong>
                                    <span className="pill pill-sage">
                                        {item.category}
                                    </span>
                                    <span className="pill pill-neutral">
                                        {item.unit}
                                    </span>
                                </div>

                                <div className="actions-cell">
                                    <button
                                        type="button"
                                        className="btn btn-secondary btn-sm"
                                        disabled={busy}
                                        onClick={() => {
                                            selectIngredient(item);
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
                                        onClick={() => setToDelete(item)}
                                    >
                                        Supprimer
                                    </button>
                                </div>
                            </div>
                        )}
                    />
                </>
            )}

            <ConfirmModal
                isOpen={toDelete !== null}
                title="Supprimer l’ingrédient"
                message={`Supprimer définitivement « ${toDelete?.name ?? ''} » ?`}
                confirmLabel="Supprimer"
                isDanger
                onConfirm={handleDelete}
                onCancel={() => setToDelete(null)}
            />
        </section>
    );
}