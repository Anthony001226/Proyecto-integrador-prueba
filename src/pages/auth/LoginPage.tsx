/**
 * @fileoverview Página de Login
 * @description Formulario de inicio de sesión para todos los roles
 * 
 * @iso25010
 * - Usabilidad: Formulario claro con feedback de errores
 * - Seguridad: Validación de campos y manejo seguro de credenciales
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/atoms/Button';
import { Input } from '../../components/atoms/Input';
import { Card } from '../../components/atoms/Card';

export const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { login, isLoading, error, clearError } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [validationErrors, setValidationErrors] = useState<{
        email?: string;
        password?: string;
    }>({});

    const validateForm = (): boolean => {
        const errors: { email?: string; password?: string } = {};

        if (!email) {
            errors.email = 'El email es requerido';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.email = 'Email inválido';
        }

        if (!password) {
            errors.password = 'La contraseña es requerida';
        } else if (password.length < 6) {
            errors.password = 'La contraseña debe tener al menos 6 caracteres';
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();

        if (!validateForm()) return;

        try {
            await login({ email, password });
            // Redirigir según rol
            navigate('/');
        } catch {
            // Error manejado por AuthContext
        }
    };

    return (
        <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4 py-20">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex items-center gap-2">
                        <div className="w-12 h-12 bg-neon rounded-2xl flex items-center justify-center">
                            <span className="text-black font-black text-xl">ES</span>
                        </div>
                    </Link>
                    <h1 className="text-3xl font-bold text-text-primary mt-4">
                        Bienvenido de vuelta
                    </h1>
                    <p className="text-text-secondary mt-2">
                        Ingresa tus credenciales para continuar
                    </p>
                </div>

                <Card variant="glass" padding="lg">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Error general */}
                        {error && (
                            <div className="p-4 bg-error/10 border border-error/30 rounded-2xl text-error text-sm">
                                {error}
                            </div>
                        )}

                        {/* Email */}
                        <Input
                            label="Correo electrónico"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="tu@email.com"
                            leftIcon={<Mail className="w-5 h-5" />}
                            error={validationErrors.email}
                            autoComplete="email"
                        />

                        {/* Password */}
                        <Input
                            label="Contraseña"
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            leftIcon={<Lock className="w-5 h-5" />}
                            rightIcon={
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="focus:outline-none"
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-5 h-5" />
                                    ) : (
                                        <Eye className="w-5 h-5" />
                                    )}
                                </button>
                            }
                            error={validationErrors.password}
                            autoComplete="current-password"
                        />

                        {/* Submit */}
                        <Button
                            type="submit"
                            fullWidth
                            size="lg"
                            isLoading={isLoading}
                            leftIcon={<LogIn className="w-5 h-5" />}
                        >
                            Iniciar Sesión
                        </Button>
                    </form>

                    {/* Registro */}
                    <div className="mt-6 text-center">
                        <p className="text-text-secondary">
                            ¿No tienes cuenta?{' '}
                            <Link
                                to="/registro"
                                className="text-neon hover:underline font-medium"
                            >
                                Regístrate como cliente
                            </Link>
                        </p>
                    </div>

                    {/* Demo credentials */}
                    <div className="mt-6 pt-6 border-t border-neon/10">
                        <p className="text-text-muted text-xs text-center mb-3">
                            Credenciales de demostración:
                        </p>
                        <div className="grid grid-cols-1 gap-2 text-xs text-text-secondary">
                            <div className="flex justify-between p-2 bg-bg-card rounded-lg">
                                <span>Cliente:</span>
                                <code className="text-neon">cliente@eventspace.com / cliente123</code>
                            </div>
                            <div className="flex justify-between p-2 bg-bg-card rounded-lg">
                                <span>Proveedor:</span>
                                <code className="text-neon">proveedor@eventspace.com / proveedor123</code>
                            </div>
                            <div className="flex justify-between p-2 bg-bg-card rounded-lg">
                                <span>Admin:</span>
                                <code className="text-neon">admin@eventspace.com / admin123</code>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default LoginPage;
