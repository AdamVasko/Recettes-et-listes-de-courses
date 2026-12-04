import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {
        try {
            await logout();
            navigate('/login');
        } catch {
            navigate('/login');
        }
    }

    return (
        <header className="navbar">
            <div className="navbar-inner">
                <Link to="/" className="navbar-brand">
                    Recettes & Courses
                </Link>

                <nav className="navbar-links">
                    <Link to="/">Accueil</Link>
                    {user && user.role === 'admin' && (
                        <Link to="/admin/users">Administration</Link>
                    )}
                </nav>

                <div className="navbar-auth">
                    {user ? (
                        <>
                            <span className="user-badge">
                                {user.username} ({user.role})
                            </span>
                            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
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