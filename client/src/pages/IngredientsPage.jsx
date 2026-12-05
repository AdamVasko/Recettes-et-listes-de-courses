import { useEffect, useState } from 'react';
import { DataList } from '../components/DataList';
import { api } from '../services/api';

export function IngredientsPage() {
    const [ingredients, setIngredients] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/ingredients')
            .then(setIngredients)
            .catch((err) => setError(err.message));
    }, []);

    return (
        <section className="card">
            <h1>Catalogue des ingrédients</h1>

            {error && <p role="alert">{error}</p>}
            {!error && ingredients === null && <p>Chargement…</p>}

            {ingredients !== null && (
                <DataList
                    items={ingredients}
                    getLabel={(ingredient) => ingredient.name}
                    renderItem={(ingredient) => (
                        <>
                            <strong>{ingredient.name}</strong>
                            {' · '}{ingredient.category}
                            {' · '}{ingredient.unit}
                        </>
                    )}
                />
            )}
        </section>
    );
}