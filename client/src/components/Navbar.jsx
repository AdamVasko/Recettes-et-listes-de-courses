import { Link, NavLink, useNavigate } from 'react-router-dom';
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

    const linkClass = ({ isActive }) =>
        isActive ? 'nav-link active' : 'nav-link';

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="navbar-brand">
                    Recettes &amp; Courses
                </Link>

                <nav className="navbar-links" aria-label="Navigation principale">
                    <NavLink to="/" end className={linkClass}>
                        Accueil
                    </NavLink>
                    <NavLink to="/recipes" className={linkClass}>
                        Recettes
                    </NavLink>
                    <NavLink to="/ingredients" className={linkClass}>
                        Ingrédients
                    </NavLink>

                    {user && (
                        <NavLink to="/mes-recettes" className={linkClass}>
                            Mes recettes
                        </NavLink>
                    )}
                    {user && (
                        <NavLink to="/shopping-lists" className={linkClass}>
                            Mes listes
                        </NavLink>
                    )}

                    {user?.role === 'admin' && (
                        <div className="nav-admin-group">
                            <span className="nav-admin-label">Admin</span>
                            <NavLink to="/admin/users" className={linkClass}>
                                Utilisateurs
                            </NavLink>
                            <NavLink to="/admin/ingredients" className={linkClass}>
                                Catalogue
                            </NavLink>
                            <NavLink to="/admin/recipes" className={linkClass}>
                                Modération
                            </NavLink>
                        </div>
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
                                className="btn btn-secondary btn-sm"
                                onClick={handleLogout}
                            >
                                Déconnexion
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-secondary btn-sm">
                                Connexion
                            </Link>
                            <Link to="/register" className="btn btn-primary btn-sm">
                                Inscription
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}