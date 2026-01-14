/**
 * @fileoverview Home del Cliente
 * @description Página principal con búsqueda, locales recientes y recomendaciones
 * 
 * @iso25010
 * - Usabilidad: Navegación intuitiva y acceso rápido a funciones principales
 * - Eficiencia: Carga optimizada con skeleton loaders
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Clock, TrendingUp, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SearchBar } from '../../components/molecules/SearchBar';
import { PropertyCard } from '../../components/organisms/PropertyCard';
import { VenueCardSkeleton } from '../../components/atoms/Skeleton';
import { Button } from '../../components/atoms/Button';
import * as api from '../../services/mockApi';
import type { Venue, SearchFilters } from '../../types';

export const HomePage: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [venues, setVenues] = useState<Venue[]>([]);
    const [recentlyViewed, setRecentlyViewed] = useState<Venue[]>([]);
    const [recommended, setRecommended] = useState<Venue[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const [venuesRes, recentRes, recommendedRes] = await Promise.all([
                    api.getVenues({}, 1, 6),
                    api.getRecentlyViewed(),
                    api.getRecommendedVenues(),
                ]);
                setVenues(venuesRes.data);
                setRecentlyViewed(recentRes);
                setRecommended(recommendedRes);
            } catch (error) {
                console.error('Error loading data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, []);

    const handleSearch = useCallback((filters: SearchFilters) => {
        const params = new URLSearchParams();
        if (filters.query) params.set('q', filters.query);
        if (filters.zone) params.set('zone', filters.zone);
        if (filters.category) params.set('category', filters.category);
        if (filters.priceMin) params.set('priceMin', String(filters.priceMin));
        if (filters.priceMax) params.set('priceMax', String(filters.priceMax));

        navigate(`/buscar?${params.toString()}`);
    }, [navigate]);

    return (
        <div className="min-h-screen bg-bg-primary">
            {/* Hero Section */}
            <section className="relative py-20 px-4 overflow-hidden">
                {/* Background glow effect */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-neon/5 rounded-full blur-3xl" />
                </div>

                <div className="relative max-w-5xl mx-auto text-center">
                    <h1 className="text-4xl md:text-6xl font-bold text-text-primary mb-6">
                        Encuentra el espacio{' '}
                        <span className="text-neon">perfecto</span>
                        <br />
                        para tu evento
                    </h1>
                    <p className="text-xl text-text-secondary mb-10 max-w-2xl mx-auto">
                        Descubre locales exclusivos para bodas, fiestas, eventos corporativos y más.
                        La plataforma premium de renta de espacios en México.
                    </p>

                    {/* Search Bar */}
                    <div className="max-w-3xl mx-auto">
                        <SearchBar onSearch={handleSearch} showFilters />
                    </div>
                </div>
            </section>

            {/* Recently Viewed */}
            {recentlyViewed.length > 0 && (
                <section className="py-12 px-4">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <Clock className="w-6 h-6 text-neon" />
                                <h2 className="text-2xl font-bold text-text-primary">
                                    Vistos recientemente
                                </h2>
                            </div>
                            <Button
                                variant="ghost"
                                rightIcon={<ArrowRight className="w-4 h-4" />}
                                onClick={() => navigate('/mi-cuenta/historial')}
                            >
                                Ver historial
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {isLoading
                                ? Array.from({ length: 4 }).map((_, i) => (
                                    <VenueCardSkeleton key={i} />
                                ))
                                : recentlyViewed.slice(0, 4).map((venue) => (
                                    <PropertyCard key={venue.id} venue={venue} />
                                ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Recommended */}
            <section className="py-12 px-4 bg-bg-secondary">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <Sparkles className="w-6 h-6 text-neon" />
                            <h2 className="text-2xl font-bold text-text-primary">
                                {user ? `Recomendados para ti, ${user.name.split(' ')[0]}` : 'Espacios destacados'}
                            </h2>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {isLoading
                            ? Array.from({ length: 4 }).map((_, i) => (
                                <VenueCardSkeleton key={i} />
                            ))
                            : recommended.map((venue) => (
                                <PropertyCard key={venue.id} venue={venue} />
                            ))}
                    </div>
                </div>
            </section>

            {/* All Venues */}
            <section className="py-12 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <TrendingUp className="w-6 h-6 text-neon" />
                            <h2 className="text-2xl font-bold text-text-primary">
                                Explora todos los espacios
                            </h2>
                        </div>
                        <Button
                            variant="outline"
                            rightIcon={<ArrowRight className="w-4 h-4" />}
                            onClick={() => navigate('/buscar')}
                        >
                            Ver todos
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {isLoading
                            ? Array.from({ length: 6 }).map((_, i) => (
                                <VenueCardSkeleton key={i} />
                            ))
                            : venues.map((venue) => (
                                <PropertyCard key={venue.id} venue={venue} />
                            ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="glass rounded-3xl p-8 md:p-12 text-center">
                        <h2 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">
                            ¿Tienes un espacio increíble?
                        </h2>
                        <p className="text-text-secondary text-lg mb-8">
                            Únete a la comunidad de proveedores de EventSpace y conecta con miles de clientes buscando el lugar perfecto.
                        </p>
                        <Button size="lg" onClick={() => navigate('/contacto-proveedores')}>
                            Conviértete en proveedor
                        </Button>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
