import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        async function fetchCurrentUser() {
            try {
                const data = await api.get('/auth/me');
                if (active) {
                    setUser(data.user);
                }
            } catch {
                if (active) {
                    setUser(null);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchCurrentUser();
        return () => {
            active = false;
        };
    }, []);

    async function login(email, password) {
        const data = await api.post('/auth/login', { email, password });
        setUser(data.user);
        return data.user;
    }

    async function register(username, email, password) {
        const data = await api.post('/auth/register', { username, email, password });
        setUser(data.user);
        return data.user;
    }

    async function logout() {
        await api.post('/auth/logout');
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth doit être utilisé dans un AuthProvider.');
    }
    return context;
}