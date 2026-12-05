import { useState } from 'react';

export function DataList({
    items,
    getLabel,
    renderItem,
    placeholder = 'Rechercher…',
    layout = 'grid',
}) {
    const [query, setQuery] = useState('');
    const search = query.trim().toLowerCase();

    const results = items.filter((item) =>
        getLabel(item).toLowerCase().includes(search),
    );

    const gridClass =
        layout === 'compact'
            ? 'datalist-compact-grid'
            : layout === 'list'
              ? 'datalist-stack'
              : 'datalist-grid';

    return (
        <>
            <div className="datalist-toolbar">
                <label className="search-field">
                    Rechercher
                    <input
                        type="search"
                        placeholder={placeholder}
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                </label>

                <span className="datalist-count">
                    {results.length} résultat{results.length === 1 ? '' : 's'}
                </span>
            </div>

            {results.length === 0 ? (
                <p className="empty-state">Aucun résultat.</p>
            ) : (
                <ul className={gridClass}>
                    {results.map((item) => (
                        <li key={item.id}>{renderItem(item)}</li>
                    ))}
                </ul>
            )}
        </>
    );
}