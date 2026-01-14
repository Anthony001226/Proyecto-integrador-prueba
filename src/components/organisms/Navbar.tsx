/**
 * @fileoverview Componente Navbar - Organismo
 * @description Barra de navegación principal con soporte para roles
 * 
 * @iso25010
 * - Usabilidad: Navegación clara y accesible
 * - Seguridad: Muestra opciones según rol del usuario
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Home,
    Search,
    MessageSquare,
    User,
    LogOut,
    Menu,
    X,
    LayoutDashboard,
    HelpCircle,
    Shield,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../atoms/Button';
import { Avatar } from '../atoms/Avatar';
import { NavItem } from '../molecules/NavItem';

/**
 * Navbar principal de EventSpace
 */
export const Navbar: React.FC = () => {
    const { user, isAuthenticated, logout, hasRole } = useAuth();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/');
        setIsMobileMenuOpen(false);
    };

    const closeMobileMenu = () => setIsMobileMenuOpen(false);

    // Navegación según rol
    const getNavItems = () => {
        if (!isAuthenticated) return [];

        const items = [];

        if (hasRole('CLIENTE')) {
            items.push(
                { to: '/', icon: <Home className="w-5 h-5" />, label: 'Inicio' },
                { to: '/buscar', icon: <Search className="w-5 h-5" />, label: 'Buscar' },
                { to: '/mensajes', icon: <MessageSquare className="w-5 h-5" />, label: 'Mensajes' },
                { to: '/mi-cuenta', icon: <User className="w-5 h-5" />, label: 'Mi Cuenta' }
            );
        }

        if (hasRole('PROVEEDOR')) {
            items.push(
                { to: '/proveedor', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard' },
                { to: '/proveedor/mensajes', icon: <MessageSquare className="w-5 h-5" />, label: 'Mensajes' },
                { to: '/proveedor/locales', icon: <Home className="w-5 h-5" />, label: 'Mis Locales' }
            );
        }

        if (hasRole('ADMIN')) {
            items.push(
                { to: '/admin-panel', icon: <Shield className="w-5 h-5" />, label: 'Panel Admin' }
            );
        }

        items.push(
            { to: '/ayuda', icon: <HelpCircle className="w-5 h-5" />, label: 'Ayuda' }
        );

        return items;
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 glass-dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link
                        to="/"
                        className="flex items-center gap-2 text-neon font-bold text-xl hover:opacity-80 transition-opacity"
                    >
                        <div className="w-8 h-8 bg-neon rounded-lg flex items-center justify-center">
                            <span className="text-black font-black text-sm">ES</span>
                        </div>
                        <span className="hidden sm:block">EventSpace</span>
                    </Link>

                    {/* Navegación desktop */}
                    <div className="hidden md:flex items-center gap-2">
                        {isAuthenticated ? (
                            <>
                                {getNavItems().map((item) => (
                                    <NavItem key={item.to} {...item} />
                                ))}
                            </>
                        ) : (
                            <>
                                <NavItem to="/" icon={<Home className="w-5 h-5" />} label="Inicio" />
                                <NavItem to="/buscar" icon={<Search className="w-5 h-5" />} label="Explorar" />
                            </>
                        )}
                    </div>

                    {/* Acciones de usuario */}
                    <div className="hidden md:flex items-center gap-4">
                        {isAuthenticated ? (
                            <>
                                <div className="flex items-center gap-3">
                                    <Avatar src={user?.avatar} name={user?.name} size="sm" />
                                    <div className="text-sm">
                                        <p className="text-text-primary font-medium">{user?.name}</p>
                                        <p className="text-text-muted text-xs capitalize">
                                            {user?.role.toLowerCase()}
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleLogout}
                                    leftIcon={<LogOut className="w-4 h-4" />}
                                >
                                    Salir
                                </Button>
                            </>
                        ) : (
                            <>
                                <Link to="/login">
                                    <Button variant="ghost">Iniciar Sesión</Button>
                                </Link>
                                <Link to="/registro">
                                    <Button>Registrarse</Button>
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Botón menú móvil */}
                    <button
                        className="md:hidden text-text-primary p-2"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        aria-label="Menú"
                    >
                        {isMobileMenuOpen ? (
                            <X className="w-6 h-6" />
                        ) : (
                            <Menu className="w-6 h-6" />
                        )}
                    </button>
                </div>
            </div>

            {/* Menú móvil */}
            {isMobileMenuOpen && (
                <div className="md:hidden glass-dark border-t border-neon/10 animate-slide-up">
                    <div className="px-4 py-4 space-y-2">
                        {isAuthenticated ? (
                            <>
                                {/* Info de usuario */}
                                <div className="flex items-center gap-3 p-4 bg-bg-card rounded-2xl mb-4">
                                    <Avatar src={user?.avatar} name={user?.name} size="md" />
                                    <div>
                                        <p className="text-text-primary font-medium">{user?.name}</p>
                                        <p className="text-text-muted text-sm capitalize">
                                            {user?.role.toLowerCase()}
                                        </p>
                                    </div>
                                </div>

                                {/* Nav items */}
                                {getNavItems().map((item) => (
                                    <NavItem key={item.to} {...item} onClick={closeMobileMenu} />
                                ))}

                                {/* Logout */}
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 w-full px-4 py-2 text-error hover:bg-error/10 rounded-2xl transition-colors"
                                >
                                    <LogOut className="w-5 h-5" />
                                    <span>Cerrar Sesión</span>
                                </button>
                            </>
                        ) : (
                            <>
                                <NavItem to="/" icon={<Home className="w-5 h-5" />} label="Inicio" onClick={closeMobileMenu} />
                                <NavItem to="/buscar" icon={<Search className="w-5 h-5" />} label="Explorar" onClick={closeMobileMenu} />
                                <div className="pt-4 space-y-2">
                                    <Link to="/login" onClick={closeMobileMenu}>
                                        <Button variant="outline" fullWidth>
                                            Iniciar Sesión
                                        </Button>
                                    </Link>
                                    <Link to="/registro" onClick={closeMobileMenu}>
                                        <Button fullWidth>Registrarse</Button>
                                    </Link>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
