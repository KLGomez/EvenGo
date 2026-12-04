import React from 'react';
import { CATEGORIES, ZONES, DATE_FILTERS } from '../data/events';

/**
 * Panel de filtros combinables.
 * Recibe el estado de filtros actual y el callback para actualizar cada filtro.
 */
export default function FilterPanel({ filters, onFilterChange, onReset, resultCount }) {
  return (
    <aside className="w-full sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto custom-scrollbar pr-1">
      <div
        className="bg-surface border border-border-subtle
          rounded-2xl p-5 flex flex-col gap-5"
      >
        {/* Header del panel */}
        <div className="flex items-center justify-between">
          <h2 className="text-white font-bold text-base flex items-center gap-2">
            <span className="text-brand-primary">⚙️</span> Filtros
          </h2>
          <button
            onClick={onReset}
            id="reset-filters-btn"
            className="text-xs text-ink-muted hover:text-white transition-colors underline underline-offset-2"
          >
            Limpiar todo
          </button>
        </div>

        {/* Buscador de texto */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
            Buscar
          </label>
          <input
            id="search-input"
            type="text"
            placeholder="Nombre o descripción..."
            value={filters.searchText}
            onChange={(e) => onFilterChange('searchText', e.target.value)}
            className="w-full bg-surface-elevated text-white placeholder-ink-subtle
              border border-border-subtle rounded-xl px-4 py-2.5 text-sm
              focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/40 transition"
          />
        </div>

        {/* Filtro de Categoría (pills) */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
            Categoría
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                id={`category-filter-${cat.toLowerCase()}`}
                onClick={() => onFilterChange('category', cat)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all duration-150 active:scale-95
                  ${
                    filters.category === cat
                      ? 'bg-brand-primary border-brand-primary text-white shadow-lg shadow-brand-primary/25'
                      : 'bg-surface-elevated border-border-subtle text-ink-secondary hover:bg-surface-hover hover:text-white'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Filtro de Zona */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="zone-filter"
            className="text-xs font-semibold text-ink-muted uppercase tracking-wider"
          >
            Zona / Barrio
          </label>
          <select
            id="zone-filter"
            value={filters.location}
            onChange={(e) => onFilterChange('location', e.target.value)}
            className="w-full bg-surface-elevated text-white border border-border-subtle
              rounded-xl px-4 py-2.5 text-sm appearance-none cursor-pointer
              focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/40 transition"
          >
            {ZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </div>

        {/* Filtro de Precio */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="price-filter"
            className="text-xs font-semibold text-ink-muted uppercase tracking-wider"
          >
            Precio
          </label>
          <select
            id="price-filter"
            value={filters.price || 'Todos'}
            onChange={(e) => onFilterChange('price', e.target.value)}
            className="w-full bg-surface-elevated text-ink-secondary border border-border-subtle
              rounded-xl px-4 py-2.5 text-sm appearance-none cursor-pointer
              focus:outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/40 transition"
          >
            <option value="Todos">Todos los precios</option>
            <option value="Gratis">Gratis</option>
            <option value="Pago">De pago</option>
          </select>
        </div>

        {/* Filtro de Fecha */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-ink-muted uppercase tracking-wider">
            Fecha
          </label>
          <div className="flex flex-col gap-1.5">
            {DATE_FILTERS.map((df) => (
              <button
                key={df.value}
                id={`date-filter-${df.value}`}
                onClick={() => onFilterChange('dateRange', df.value)}
                className={`text-sm font-medium px-4 py-2.5 rounded-xl text-left border transition-all duration-150
                  ${
                    filters.dateRange === df.value
                      ? 'bg-brand-primary/15 border-brand-primary/50 text-brand-primary font-semibold'
                      : 'bg-surface-elevated border-border-subtle text-ink-muted hover:bg-surface-hover hover:text-white'
                  }`}
              >
                {df.label}
              </button>
            ))}
          </div>
        </div>

        {/* Contador de resultados */}
        <div className="pt-2 border-t border-border-subtle text-center">
          <p className="text-ink-muted text-xs">
            <span className="text-brand-gold font-bold text-sm">{resultCount}</span>{' '}
            evento{resultCount !== 1 ? 's' : ''} encontrado{resultCount !== 1 ? 's' : ''}
          </p>
        </div>
      </div>
    </aside>
  );
}
