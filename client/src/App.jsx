import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { IngredientsPage } from './pages/IngredientsPage';
import { RecipesPage } from './pages/RecipesPage';
import { MyRecipesPage } from './pages/MyRecipesPage';
import { ShoppingListsPage } from './pages/ShoppingListsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminIngredientsPage } from './pages/AdminIngredientsPage';
import { AdminRecipesPage } from './pages/AdminRecipesPage';

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Navbar />
                <main className="container">
                    <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/ingredients" element={<IngredientsPage />} />
                        <Route path="/recipes" element={<RecipesPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route
                            path="/mes-recettes"
                            element={
                                <ProtectedRoute>
                                    <MyRecipesPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/shopping-lists"
                            element={
                                <ProtectedRoute>
                                    <ShoppingListsPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/users"
                            element={
                                <ProtectedRoute requireAdmin>
                                    <AdminUsersPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/ingredients"
                            element={
                                <ProtectedRoute requireAdmin>
                                    <AdminIngredientsPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route
                            path="/admin/recipes"
                            element={
                                <ProtectedRoute requireAdmin>
                                    <AdminRecipesPage />
                                </ProtectedRoute>
                            }
                        />
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </main>
            </AuthProvider>
        </BrowserRouter>
    );
}