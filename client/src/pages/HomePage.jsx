import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function HomePage() {
    const { user } = useAuth();

    return (
        <section className="card">
            <h1>Gestion de recettes et listes de courses</h1>
            {user ? (
                <div>
                    <p>
                        Connecté en tant que <strong>{user.username}</strong> ({user.role}).
                    </p>
                    {user.role === 'admin' && (
                        <Link to="/admin/users" className="btn btn-primary">
                            Gérer les utilisateurs
                        </Link>
                    )}
                </div>
            ) : (
                <div>
                    <p>
                        Connectez-vous pour gérer vos recettes personnelles et préparer vos listes de courses.
                    </p>
                    <div className="actions-cell">
                        <Link to="/login" className="btn btn-primary">
                            Se connecter
                        </Link>
                        <Link to="/register" className="btn btn-secondary">
                            Créer un compte
                        </Link>
                    </div>
                </div>
            )}
        </section>
    );
}