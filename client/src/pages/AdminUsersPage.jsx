import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ConfirmModal } from '../components/ConfirmModal';

export function AdminUsersPage() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [userToDelete, setUserToDelete] = useState(null);

    async function loadUsers() {
        try {
            setError('');
            const data = await api.get('/users');
            setUsers(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadUsers();
    }, []);

    async function handleToggleRole(targetUser) {
        const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
        try {
            setError('');
            const updated = await api.patch(`/users/${targetUser.id}/role`, { role: nextRole });
            setUsers((prev) =>
                prev.map((item) => (item.id === updated.id ? { ...item, role: updated.role } : item))
            );
        } catch (err) {
            setError(err.message);
        }
    }

    async function handleConfirmDelete() {
        if (!userToDelete) {
            return;
        }

        try {
            setError('');
            await api.delete(`/users/${userToDelete.id}`);
            setUsers((prev) => prev.filter((item) => item.id !== userToDelete.id));
        } catch (err) {
            setError(err.message);
        } finally {
            setUserToDelete(null);
        }
    }

    if (loading) {
        return <p className="status-text">Chargement des utilisateurs...</p>;
    }

    return (
        <section className="card">
            <h1>Gestion des utilisateurs</h1>
            {error && <div className="alert-error">{error}</div>}

            <div className="table-wrapper">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Nom</th>
                            <th>Email</th>
                            <th>Rôle</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((item) => {
                            const isSelf = item.id === currentUser?.id;
                            return (
                                <tr key={item.id}>
                                    <td>{item.username}</td>
                                    <td>{item.email}</td>
                                    <td>
                                        <span className={`role-pill ${item.role}`}>{item.role}</span>
                                    </td>
                                    <td className="actions-cell">
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            disabled={isSelf}
                                            onClick={() => handleToggleRole(item)}
                                        >
                                            {item.role === 'admin' ? 'Passer User' : 'Passer Admin'}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-danger"
                                            disabled={isSelf}
                                            onClick={() => setUserToDelete(item)}
                                        >
                                            Supprimer
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <ConfirmModal
                isOpen={Boolean(userToDelete)}
                title="Supprimer cet utilisateur ?"
                message={
                    userToDelete
                        ? `Le compte ${userToDelete.username} (${userToDelete.email}) ainsi que ses données seront définitivement supprimés.`
                        : ''
                }
                confirmLabel="Supprimer"
                isDanger
                onConfirm={handleConfirmDelete}
                onCancel={() => setUserToDelete(null)}
            />
        </section>
    );
}