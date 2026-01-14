/**
 * @fileoverview Página de Registro
 * @description Formulario de registro SOLO para clientes
 * Los proveedores son creados por administradores
 * 
 * @iso25010
 * - Seguridad: Restricción de registro solo para clientes
 * - Usabilidad: Preferencias iniciales para recomendaciones personalizadas
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, Phone, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/atoms/Button';
import { Input } from '../../components/atoms/Input';
import { Card } from '../../components/atoms/Card';

export const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const { register, isLoading, error, clearError } = useAuth();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

    const updateField = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (validationErrors[field]) {
            setValidationErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    const validateForm = (): boolean => {
        const errors: Record<string, string> = {};

        if (!formData.name.trim()) {
            errors.name = 'El nombre es requerido';
        } else if (formData.name.trim().length < 3) {
            errors.name = 'El nombre debe tener al menos 3 caracteres';
        }

        if (!formData.email) {
            errors.email = 'El email es requerido';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Email inválido';
        }

        if (formData.phone && !/^\+?[\d\s-]{10,}$/.test(formData.phone)) {
            errors.phone = 'Número de teléfono inválido';
        }

        if (!formData.password) {
            errors.password = 'La contraseña es requerida';
        } else if (formData.password.length < 6) {
            errors.password = 'La contraseña debe tener al menos 6 caracteres';
        }

        if (formData.password !== formData.confirmPassword) {
            errors.confirmPassword = 'Las contraseñas no coinciden';
        }

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        clearError();

        if (!validateForm()) return;

        try {
            await register({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                phone: formData.phone || undefined,
            });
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
                        Crea tu cuenta
                    </h1>
                    <p className="text-text-secondary mt-2">
                        Regístrate para encontrar el espacio perfecto para tu evento
                    </p>
                </div>

                <Card variant="glass" padding="lg">
                    {/* Aviso de solo clientes */}
                    <div className="mb-6 p-4 bg-neon/10 border border-neon/30 rounded-2xl">
                        <p className="text-sm text-text-primary">
                            <span className="text-neon font-semibold">Nota:</span> Este registro es exclusivamente para clientes.
                            Si eres proveedor de espacios, contacta con nuestro equipo.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Error general */}
                        {error && (
                            <div className="p-4 bg-error/10 border border-error/30 rounded-2xl text-error text-sm">
                                {error}
                            </div>
                        )}

                        {/* Nombre */}
                        <Input
                            label="Nombre completo"
                            type="text"
                            value={formData.name}
                            onChange={(e) => updateField('name', e.target.value)}
                            placeholder="Tu nombre"
                            leftIcon={<User className="w-5 h-5" />}
                            error={validationErrors.name}
                            autoComplete="name"
                        />

                        {/* Email */}
                        <Input
                            label="Correo electrónico"
                            type="email"
                            value={formData.email}
                            onChange={(e) => updateField('email', e.target.value)}
                            placeholder="tu@email.com"
                            leftIcon={<Mail className="w-5 h-5" />}
                            error={validationErrors.email}
                            autoComplete="email"
                        />

                        {/* Teléfono */}
                        <Input
                            label="Teléfono (opcional)"
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => updateField('phone', e.target.value)}
                            placeholder="+52 55 1234 5678"
                            leftIcon={<Phone className="w-5 h-5" />}
                            error={validationErrors.phone}
                            autoComplete="tel"
                        />

                        {/* Password */}
                        <Input
                            label="Contraseña"
                            type={showPassword ? 'text' : 'password'}
                            value={formData.password}
                            onChange={(e) => updateField('password', e.target.value)}
                            placeholder="Mínimo 6 caracteres"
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
                            autoComplete="new-password"
                        />

                        {/* Confirm Password */}
                        <Input
                            label="Confirmar contraseña"
                            type={showPassword ? 'text' : 'password'}
                            value={formData.confirmPassword}
                            onChange={(e) => updateField('confirmPassword', e.target.value)}
                            placeholder="Repite tu contraseña"
                            leftIcon={<Lock className="w-5 h-5" />}
                            error={validationErrors.confirmPassword}
                            autoComplete="new-password"
                        />

                        {/* Submit */}
                        <Button
                            type="submit"
                            fullWidth
                            size="lg"
                            isLoading={isLoading}
                            leftIcon={<UserPlus className="w-5 h-5" />}
                        >
                            Crear Cuenta
                        </Button>
                    </form>

                    {/* Login link */}
                    <div className="mt-6 text-center">
                        <p className="text-text-secondary">
                            ¿Ya tienes cuenta?{' '}
                            <Link
                                to="/login"
                                className="text-neon hover:underline font-medium"
                            >
                                Inicia sesión
                            </Link>
                        </p>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default RegisterPage;
