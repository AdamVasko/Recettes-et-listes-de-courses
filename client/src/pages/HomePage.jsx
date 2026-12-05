import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function HomePage() {
    const { user } = useAuth();

    return (
        <div>
            <section className="hero-card">
                <span className="hero-eyebrow">Carnet de cuisine partagé</span>
                <h1>Vos recettes et listes de courses, au même endroit</h1>
                <p className="hero-lead">
                    {user
                        ? `Bonjour ${user.username}. Consultez les recettes de la communauté, gérez votre carnet personnel et préparez vos courses en quelques clics.`
                        : 'Parcourez les recettes publiques, consultez les ingrédients et créez un compte pour enregistrer vos propres plats et listes de courses.'}
                </p>

                <div className="actions-cell">
                    <Link to="/recipes" className="btn btn-primary">
                        Explorer les recettes
                    </Link>
                    {user ? (
                        <Link to="/shopping-lists" className="btn btn-secondary">
                            Ouvrir mes listes
                        </Link>
                    ) : (
                        <Link to="/register" className="btn btn-secondary">
                            Créer un compte
                        </Link>
                    )}
                </div>
            </section>

            <section className="home-grid">
                <Link to="/recipes" className="home-tile">
                    <div>
                        <h2>Recettes publiques</h2>
                        <p>
                            Découvrez les plats partagés avec leurs ingrédients
                            et temps de préparation.
                        </p>
                    </div>
                    <span className="home-tile-link">Voir le catalogue</span>
                </Link>

                <Link to="/ingredients" className="home-tile">
                    <div>
                        <h2>Catalogue d’ingrédients</h2>
                        <p>
                            Retrouvez l’ensemble des ingrédients de référence,
                            classés par catégorie.
                        </p>
                    </div>
                    <span className="home-tile-link">
                        Consulter les ingrédients
                    </span>
                </Link>

                {user && (
                    <>
                        <Link to="/mes-recettes" className="home-tile">
                            <div>
                                <h2>Mes recettes</h2>
                                <p>
                                    Créez, modifiez et choisissez de garder vos
                                    recettes privées ou publiques.
                                </p>
                            </div>
                            <span className="home-tile-link">
                                Gérer mon carnet
                            </span>
                        </Link>

                        <Link to="/shopping-lists" className="home-tile">
                            <div>
                                <h2>Mes listes de courses</h2>
                                <p>
                                    Importez les ingrédients d’une recette et
                                    cochez vos achats au fur et à mesure.
                                </p>
                            </div>
                            <span className="home-tile-link">
                                Accéder à mes listes
                            </span>
                        </Link>
                    </>
                )}

                {user?.role === 'admin' && (
                    <>
                        <Link
                            to="/admin/users"
                            className="home-tile home-tile-admin"
                        >
                            <div>
                                <h2>Administration utilisateurs</h2>
                                <p>
                                    Consultez les comptes inscrits et gérez les
                                    rôles administrateur.
                                </p>
                            </div>
                            <span className="home-tile-link">
                                Gérer les utilisateurs
                            </span>
                        </Link>

                        <Link
                            to="/admin/ingredients"
                            className="home-tile home-tile-admin"
                        >
                            <div>
                                <h2>Gestion du catalogue</h2>
                                <p>
                                    Ajoutez, modifiez ou supprimez les ingrédients
                                    globaux de l’application.
                                </p>
                            </div>
                            <span className="home-tile-link">
                                Éditer le catalogue
                            </span>
                        </Link>

                        <Link
                            to="/admin/recipes"
                            className="home-tile home-tile-admin"
                        >
                            <div>
                                <h2>Modération des recettes</h2>
                                <p>
                                    Supervisez les recettes publiées et retirez-les
                                    du catalogue si nécessaire.
                                </p>
                            </div>
                            <span className="home-tile-link">
                                Modérer les recettes
                            </span>
                        </Link>
                    </>
                )}
            </section>
        </div>
    );
}