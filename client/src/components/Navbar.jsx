import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        try {
            await logout();
        } finally {
            navigate('/login');
        }
    }

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="navbar-brand">
                    Recettes &amp; Courses
                </Link>

                <nav className="navbar-links" aria-label="Navigation principale">
                    <Link to="/">Accueil</Link>
                    <Link to="/recipes">Recettes</Link>
                    <Link to="/ingredients">Ingrédients</Link>
                    {user && <Link to="/mes-recettes">Mes recettes</Link>}
                    {user && <Link to="/shopping-lists">Mes listes de courses</Link>}

                    {user?.role === 'admin' && (
                        <>
                            <Link to="/admin/users">Utilisateurs</Link>
                            <Link to="/admin/ingredients">Gérer les ingrédients</Link>
                            <Link to="/admin/recipes">Modérer les recettes</Link>
                        </>
                    )}
                </nav>

                <div className="navbar-auth">
                    {user ? (
                        <>
                            <span className="user-badge">
                                {user.username} ({user.role})
                            </span>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={handleLogout}
                            >
                                Déconnexion
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-secondary">
                                Connexion
                            </Link>
                            <Link to="/register" className="btn btn-primary">
                                Inscription
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}