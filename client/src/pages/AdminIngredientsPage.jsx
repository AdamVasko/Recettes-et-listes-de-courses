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
            .catch((err) => setError(err.message));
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
                const updated = await api.put(`/ingredients/${editing.id}`, data);
                setIngredients((current) =>
                    current.map((item) => item.id === updated.id ? updated : item),
                );
                setEditing(null);
            } else {
                const created = await api.post('/ingredients', data);
                setIngredients((current) => [...current, created]);
                form.reset();
            }
        } catch (err) {
            setError(err.message);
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
            setIngredients((current) => current.filter((item) => item.id !== id));
            if (editing?.id === id) setEditing(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="card">
            <h1>Gestion des ingrédients</h1>

            {error && <p role="alert">{error}</p>}
            {ingredients === null && !error && <p>Chargement…</p>}

            {ingredients !== null && (
                <>
                    <h2>{editing ? `Modifier ${editing.name}` : 'Ajouter un ingrédient'}</h2>

                    <form key={editing?.id ?? 'new'} onSubmit={handleSubmit}>
                        <fieldset disabled={busy}>
                            <p>
                                <label>
                                    Nom
                                    <input
                                        name="name"
                                        required
                                        maxLength={255}
                                        defaultValue={editing?.name ?? ''}
                                    />
                                </label>
                            </p>

                            <p>
                                <label>
                                    Unité
                                    <input
                                        name="unit"
                                        required
                                        maxLength={255}
                                        defaultValue={editing?.unit ?? 'g'}
                                    />
                                </label>
                            </p>

                            <p>
                                <label>
                                    Catégorie
                                    <input
                                        name="category"
                                        required
                                        maxLength={255}
                                        defaultValue={editing?.category ?? 'Autre'}
                                    />
                                </label>
                            </p>

                            <button type="submit" className="btn btn-primary">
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
                        </fieldset>
                    </form>

                    <h2>Catalogue</h2>

                    <DataList
                        items={ingredients}
                        getLabel={(item) => item.name}
                        renderItem={(item) => (
                            <>
                                <strong>{item.name}</strong> · {item.category} · {item.unit}
                                <div className="actions-cell">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        disabled={busy}
                                        onClick={() => {
                                            selectIngredient(item);
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}
                                    >
                                        Modifier
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-danger"
                                        disabled={busy}
                                        onClick={() => setToDelete(item)}
                                    >
                                        Supprimer
                                    </button>
                                </div>
                            </>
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