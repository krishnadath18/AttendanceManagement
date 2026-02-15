import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

const API_BASE_URL = 'http://localhost:5000';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [accessToken, setAccessToken] = useState(null);
    const [refreshToken, setRefreshToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load tokens from localStorage on mount
    useEffect(() => {
        const storedAccessToken = localStorage.getItem('accessToken');
        const storedRefreshToken = localStorage.getItem('refreshToken');
        const storedUser = localStorage.getItem('user');

        if (storedAccessToken && storedRefreshToken) {
            setAccessToken(storedAccessToken);
            setRefreshToken(storedRefreshToken);
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
        }
        setLoading(false);
    }, []);

    // Save tokens to localStorage whenever they change
    useEffect(() => {
        if (accessToken) {
            localStorage.setItem('accessToken', accessToken);
        } else {
            localStorage.removeItem('accessToken');
        }

        if (refreshToken) {
            localStorage.setItem('refreshToken', refreshToken);
        } else {
            localStorage.removeItem('refreshToken');
        }

        if (user) {
            localStorage.setItem('user', JSON.stringify(user));
        } else {
            localStorage.removeItem('user');
        }
    }, [accessToken, refreshToken, user]);

    const login = async (email, password) => {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            setUser(data.data.user);
            setAccessToken(data.data.accessToken);
            setRefreshToken(data.data.refreshToken);

            return { success: true, data: data.data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const register = async (userData) => {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            setUser(data.data.user);
            setAccessToken(data.data.accessToken);
            setRefreshToken(data.data.refreshToken);

            return { success: true, data: data.data };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const logout = useCallback(async () => {
        try {
            if (accessToken) {
                await fetch(`${API_BASE_URL}/auth/logout`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${accessToken}`
                    }
                });
            }
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setUser(null);
            setAccessToken(null);
            setRefreshToken(null);
            localStorage.clear();
        }
    }, [accessToken]);

    const refreshAccessToken = useCallback(async () => {
        try {
            if (!refreshToken) return false;

            const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error('Token refresh failed');
            }

            setAccessToken(data.data.accessToken);
            return true;
        } catch (error) {
            console.error('Token refresh error:', error);
            logout();
            return false;
        }
    }, [refreshToken, logout]);

    // Auto-refresh token before expiry
    useEffect(() => {
        if (!accessToken) return;

        // Refresh token 5 minutes before expiry (assuming 24h token)
        const refreshInterval = setInterval(() => {
            refreshAccessToken();
        }, 23 * 60 * 60 * 1000); // 23 hours

        return () => clearInterval(refreshInterval);
    }, [accessToken, refreshAccessToken]);

    const authFetch = useCallback(async (url, options = {}) => {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (accessToken) {
            headers['Authorization'] = `Bearer ${accessToken}`;
        }

        let response = await fetch(`${API_BASE_URL}${url}`, {
            ...options,
            headers
        });

        // If token expired, try to refresh and retry
        if (response.status === 401 && refreshToken) {
            const refreshSuccess = await refreshAccessToken();
            if (refreshSuccess) {
                headers['Authorization'] = `Bearer ${localStorage.getItem('accessToken')}`;
                response = await fetch(`${API_BASE_URL}${url}`, {
                    ...options,
                    headers
                });
            }
        }

        return response;
    }, [accessToken, refreshToken, refreshAccessToken]);

    const value = {
        user,
        accessToken,
        loading,
        isAuthenticated: !!accessToken,
        login,
        register,
        logout,
        authFetch
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;
