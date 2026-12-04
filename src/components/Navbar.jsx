import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import useFavorites from '../hooks/useFavorites';
import FavoritesDrawer from './FavoritesDrawer';

/**
 * Barra de navegación superior con branding de EvenGo, enrutamiento activo y acceso a Favoritos (Mi Ruta).
 * Transparente en la parte superior para fundirse con el Hero y con fondo translúcido al hacer scroll.
 */
export default function Navbar({ onNavigateToAgenda }) {
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 16 : false
  );
  const { favorites } = useFavorites();

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 16;
      setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full no-print print:hidden">
      <div
        className={`px-3 sm:px-6 py-3 sm:py-4 border-b transition-all duration-300 ${
          isScrolled
            ? 'bg-canvas/85 backdrop-blur-md border-border-subtle shadow-lg shadow-black/20'
            : 'bg-transparent border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          {/* Logo y Nombre */}
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group flex-shrink-0">
            <div
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-r from-[#FFB800] via-[#FF4518] to-[#E11D74]
                flex items-center justify-center text-base sm:text-lg shadow-lg shadow-brand-primary/25
                group-hover:scale-105 transition-transform"
            >
              🗺️
            </div>
            <div>
              <span className="text-white font-extrabold text-lg sm:text-xl tracking-tight">
                Even<span className="text-brand-primary">Go</span>
              </span>
              <p className="text-ink-subtle text-[10px] sm:text-xs -mt-0.5 hidden sm:block">
                Buenos Aires
              </p>
            </div>
          </Link>

          {/* Menú de Navegación Principal Responsivo */}
          <nav className="flex items-center flex-wrap justify-end gap-1 sm:gap-2">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `text-[10px] sm:text-sm font-semibold px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl transition-all ${
                  isActive
                    ? 'bg-surface-elevated text-white border border-border-subtle'
                    : 'text-ink-muted hover:text-white hover:bg-surface-hover/60'
                }`
              }
            >
              Agenda 📅
            </NavLink>

            {/* Ítem Destacado: Radar Cultural 📊 */}
            <NavLink
              to="/radar-cultural"
              className={({ isActive }) =>
                `text-[10px] sm:text-sm font-semibold px-2 py-1.5 sm:px-3.5 sm:py-2 rounded-xl transition-all flex items-center gap-1 sm:gap-1.5 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#FFB800] via-[#FF4518] to-[#E11D74] text-white shadow-lg shadow-brand-primary/25 border border-brand-primary/40'
                    : 'bg-surface-elevated border border-border-subtle text-ink-secondary hover:bg-surface-hover hover:border-brand-primary/40 hover:text-white'
                }`
              }
            >
              <span>Radar Cultural</span>
              <span className="px-1 py-0.2 sm:px-1.5 sm:py-0.5 text-[9px] sm:text-[10px] font-bold bg-canvas/80 text-brand-gold rounded-md border border-brand-gold/40">
                PRO
              </span>
            </NavLink>

            {/* Botón Disparador de Mis Eventos Guardados (Mi Ruta) */}
            <button
              type="button"
              onClick={() => setIsFavoritesOpen(true)}
              className="relative flex items-center gap-1 sm:gap-2 text-[10px] sm:text-sm font-semibold px-2 py-1.5 sm:px-3 sm:py-2 rounded-xl text-ink-secondary hover:text-white hover:bg-surface-hover bg-surface-elevated/60 border border-border-subtle transition-all active:scale-95"
            >
              <span>Mi Ruta</span>
              <span className="text-brand-magenta">❤️</span>
              {favorites.length > 0 && (
                <span className="px-1 py-0.2 sm:px-1.5 sm:py-0.5 text-[9px] sm:text-[10px] font-bold bg-brand-magenta text-white rounded-full">
                  {favorites.length}
                </span>
              )}
            </button>
          </nav>
        </div>
      </div>

      {/* Drawer de Favoritos */}
      <FavoritesDrawer
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        onNavigateToAgenda={onNavigateToAgenda}
      />
    </header>
  );
}
