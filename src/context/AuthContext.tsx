/**
 * @fileoverview Contexto de Autenticación para EventSpace
 * @description Gestiona el estado de autenticación global con soporte para roles CLIENTE, PROVEEDOR y ADMIN
 * 
 * @iso25010
 * - Seguridad: Control de acceso basado en roles (RBAC)
 * - Usabilidad: Estado de autenticación persistente y feedback de errores claro
 * - Mantenibilidad: Lógica centralizada de autenticación
 */

import React, { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type { User, AuthState, LoginCredentials, RegisterData, UserRole } from '../types';
import * as api from '../services/mockApi';

// ==================== TIPOS DEL CONTEXTO ====================

interface AuthContextType extends AuthState {
    /** Inicia sesión con credenciales */
    login: (credentials: LoginCredentials) => Promise<void>;
    /** Registra un nuevo cliente (solo rol CLIENTE permitido) */
    register: (data: RegisterData) => Promise<void>;
    /** Cierra sesión */
    logout: () => Promise<void>;
    /** Verifica si el usuario tiene un rol específico */
    hasRole: (role: UserRole) => boolean;
    /** Verifica si el usuario tiene alguno de los roles especificados */
    hasAnyRole: (roles: UserRole[]) => boolean;
    /** Limpia errores de autenticación */
    clearError: () => void;
}

// ==================== CONTEXTO ====================

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Clave para localStorage
const STORAGE_KEY = 'eventspace_user';

// ==================== PROVIDER ====================

interface AuthProviderProps {
    children: ReactNode;
}

/**
 * Proveedor del contexto de autenticación
 * 
 * @example
 * ```tsx
 * <AuthProvider>
 *   <App />
 * </AuthProvider>
 * ```
 */
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [state, setState] = useState<AuthState>({
        user: null,
        isAuthenticated: false,
        isLoading: true,
        error: null,
    });

    // Restaurar sesión al cargar
    useEffect(() => {
        const storedUser = localStorage.getItem(STORAGE_KEY);
        if (storedUser) {
            try {
                const user = JSON.parse(storedUser) as User;
                setState({
                    user,
                    isAuthenticated: true,
                    isLoading: false,
                    error: null,
                });
            } catch {
                localStorage.removeItem(STORAGE_KEY);
                setState((prev) => ({ ...prev, isLoading: false }));
            }
        } else {
            setState((prev) => ({ ...prev, isLoading: false }));
        }
    }, []);

    /**
     * Inicia sesión con email y contraseña
     */
    const login = useCallback(async (credentials: LoginCredentials) => {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        try {
            const user = await api.login(credentials);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
            setState({
                user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
            });
        } catch (error) {
            setState((prev) => ({
                ...prev,
                isLoading: false,
                error: error instanceof Error ? error.message : 'Error al iniciar sesión',
            }));
            throw error;
        }
    }, []);

    /**
     * Registra un nuevo cliente
     * NOTA: Solo clientes pueden registrarse. Los proveedores son creados por administradores.
     */
    const register = useCallback(async (data: RegisterData) => {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        try {
            const user = await api.register(data);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
            setState({
                user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
            });
        } catch (error) {
            setState((prev) => ({
                ...prev,
                isLoading: false,
                error: error instanceof Error ? error.message : 'Error al registrarse',
            }));
            throw error;
        }
    }, []);

    /**
     * Cierra sesión y limpia datos locales
     */
    const logout = useCallback(async () => {
        setState((prev) => ({ ...prev, isLoading: true }));

        try {
            await api.logout();
        } finally {
            localStorage.removeItem(STORAGE_KEY);
            setState({
                user: null,
                isAuthenticated: false,
                isLoading: false,
                error: null,
            });
        }
    }, []);

    /**
     * Verifica si el usuario actual tiene un rol específico
     */
    const hasRole = useCallback(
        (role: UserRole): boolean => {
            return state.user?.role === role;
        },
        [state.user]
    );

    /**
     * Verifica si el usuario actual tiene alguno de los roles especificados
     */
    const hasAnyRole = useCallback(
        (roles: UserRole[]): boolean => {
            return state.user ? roles.includes(state.user.role) : false;
        },
        [state.user]
    );

    /**
     * Limpia el error de autenticación actual
     */
    const clearError = useCallback(() => {
        setState((prev) => ({ ...prev, error: null }));
    }, []);

    const value: AuthContextType = {
        ...state,
        login,
        register,
        logout,
        hasRole,
        hasAnyRole,
        clearError,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ==================== HOOKS ====================

/**
 * Hook para acceder al contexto de autenticación
 * 
 * @throws Error si se usa fuera del AuthProvider
 * 
 * @example
 * ```tsx
 * const { user, login, logout, hasRole } = useAuth();
 * ```
 */
export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth debe usarse dentro de un AuthProvider');
    }
    return context;
};

// ==================== COMPONENTES PROTEGIDOS ====================

interface ProtectedRouteProps {
    children: ReactNode;
    /** Roles permitidos para acceder a la ruta */
    allowedRoles?: UserRole[];
    /** Componente a mostrar si no autorizado (por defecto redirige) */
    fallback?: ReactNode;
}

/**
 * Componente para proteger rutas basado en autenticación y roles
 * 
 * @iso25010 Seguridad: Implementa el principio de mínimo privilegio
 * 
 * @example
 * ```tsx
 * <ProtectedRoute allowedRoles={['ADMIN']}>
 *   <AdminPanel />
 * </ProtectedRoute>
 * ```
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
    children,
    allowedRoles,
    fallback,
}) => {
    const { isAuthenticated, isLoading, user } = useAuth();

    // Mostrar loading mientras verifica autenticación
    if (isLoading) {
        return (
            <div className="min-h-screen bg-bg-primary flex items-center justify-center">
                <div className="animate-pulse-neon">
                    <div className="w-16 h-16 border-4 border-neon border-t-transparent rounded-full animate-spin" />
                </div>
            </div>
        );
    }

    // No autenticado
    if (!isAuthenticated) {
        return fallback ? <>{fallback}</> : null;
    }

    // Verificar roles si se especificaron
    if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        return fallback ? (
            <>{fallback}</>
        ) : (
            <div className="min-h-screen bg-bg-primary flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-neon mb-4">403</h1>
                    <p className="text-text-secondary">No tienes permisos para acceder a esta página</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};

export default AuthContext;
