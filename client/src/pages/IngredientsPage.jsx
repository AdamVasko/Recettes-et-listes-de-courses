import { useEffect, useState } from 'react';
import { DataList } from '../components/DataList';
import { api } from '../services/api';

export function IngredientsPage() {
    const [ingredients, setIngredients] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/ingredients')
            .then(setIngredients)
            .catch((requestError) => setError(requestError.message));
    }, []);

    return (
        <section className="card">
            <div className="page-header">
                <div>
                    <h1>Catalogue des ingrédients</h1>
                    <p className="page-subtitle">
                        Liste de référence des ingrédients disponibles pour vos
                        recettes et vos courses.
                    </p>
                </div>
            </div>

            {error && <p role="alert">{error}</p>}
            {!error && ingredients === null && (
                <p className="status-text">Chargement…</p>
            )}

            {ingredients !== null && (
                <DataList
                    items={ingredients}
                    layout="compact"
                    placeholder="Rechercher un ingrédient..."
                    getLabel={(ingredient) =>
                        `${ingredient.name} ${ingredient.category}`
                    }
                    renderItem={(ingredient) => (
                        <div className="ingredient-card">
                            <span className="ingredient-card-title">
                                {ingredient.name}
                            </span>
                            <div className="recipe-meta">
                                <span className="pill pill-sage">
                                    {ingredient.category}
                                </span>
                                <span className="pill pill-neutral">
                                    {ingredient.unit}
                                </span>
                            </div>
                        </div>
                    )}
                />
            )}
        </section>
    );
}