import { useEffect, useState } from 'react';
import { ConfirmModal } from '../components/ConfirmModal';
import { DataList } from '../components/DataList';
import { api } from '../services/api';

export function AdminRecipesPage() {
    const [recipes, setRecipes] = useState(null);
    const [selectedRecipe, setSelectedRecipe] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [actionError, setActionError] = useState('');
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        api.get('/admin/recipes')
            .then(setRecipes)
            .catch((error) => setLoadError(error.message));
    }, []);

    async function handleUnpublish() {
        const { id } = selectedRecipe;
        setSelectedRecipe(null);
        setActionError('');
        setBusy(true);

        try {
            await api.patch(`/admin/recipes/${id}/unpublish`);
            setRecipes((current) => current.filter((recipe) => recipe.id !== id));
        } catch (error) {
            setActionError(error.message);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="card">
            <h1>Modération des recettes</h1>

            {loadError && <p role="alert">{loadError}</p>}
            {actionError && <p role="alert">{actionError}</p>}
            {!loadError && recipes === null && <p>Chargement…</p>}

            {recipes?.length === 0 && <p>Aucune recette publique à modérer.</p>}

            {recipes?.length > 0 && (
                <DataList
                    items={recipes}
                    getLabel={(recipe) => recipe.title}
                    renderItem={(recipe) => (
                        <article>
                            <h2>{recipe.title}</h2>
                            {recipe.description && <p>{recipe.description}</p>}

                            <button
                                type="button"
                                className="btn btn-danger"
                                disabled={busy}
                                onClick={() => setSelectedRecipe(recipe)}
                            >
                                Retirer du catalogue
                            </button>
                        </article>
                    )}
                />
            )}

            <ConfirmModal
                isOpen={selectedRecipe !== null}
                title="Retirer la recette du catalogue"
                message={`« ${selectedRecipe?.title ?? ''} » deviendra privée.`}
                confirmLabel="Retirer"
                isDanger
                onConfirm={handleUnpublish}
                onCancel={() => setSelectedRecipe(null)}
            />
        </section>
    );
}