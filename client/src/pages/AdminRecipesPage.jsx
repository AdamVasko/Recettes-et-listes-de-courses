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
            setRecipes((current) =>
                current.filter((recipe) => recipe.id !== id),
            );
        } catch (error) {
            setActionError(error.message);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } finally {
            setBusy(false);
        }
    }

    return (
        <section className="card">
            <div className="page-header">
                <div>
                    <h1>Modération des recettes</h1>
                    <p className="page-subtitle">
                        Supervisez les recettes publiées et repassez-les en privé
                        si nécessaire.
                    </p>
                </div>
            </div>

            {loadError && <p role="alert">{loadError}</p>}
            {actionError && <p role="alert">{actionError}</p>}
            {!loadError && recipes === null && (
                <p className="status-text">Chargement…</p>
            )}

            {recipes?.length === 0 && (
                <p className="empty-state">
                    Aucune recette publique à modérer.
                </p>
            )}

            {recipes?.length > 0 && (
                <DataList
                    items={recipes}
                    placeholder="Rechercher une recette à modérer..."
                    getLabel={(recipe) => recipe.title}
                    renderItem={(recipe) => (
                        <article className="recipe-card">
                            <div className="recipe-card-header">
                                <h2>{recipe.title}</h2>
                                <span className="pill pill-sage">Publique</span>
                            </div>

                            {recipe.description && (
                                <p className="recipe-description">
                                    {recipe.description}
                                </p>
                            )}

                            <div className="recipe-card-footer">
                                <button
                                    type="button"
                                    className="btn btn-danger btn-sm"
                                    disabled={busy}
                                    onClick={() => setSelectedRecipe(recipe)}
                                >
                                    Retirer du catalogue
                                </button>
                            </div>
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