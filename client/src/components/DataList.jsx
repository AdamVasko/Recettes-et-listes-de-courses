import { useState } from 'react';

export function DataList({ items, getLabel, renderItem }) {
    const [query, setQuery] = useState('');
    const search = query.trim().toLowerCase();
    const results = items.filter((item) =>
        getLabel(item).toLowerCase().includes(search),
    );

    return (
        <>
            <label>
                Rechercher
                <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                />
            </label>

            {results.length === 0 ? (
                <p>Aucun résultat.</p>
            ) : (
                <ul>
                    {results.map((item) => (
                        <li key={item.id}>{renderItem(item)}</li>
                    ))}
                </ul>
            )}
        </>
    );
}