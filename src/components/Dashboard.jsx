import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from 'recharts';
import {
  Download,
  ChevronDown,
  FileText,
  Table,
} from 'lucide-react';
import { useEventAnalytics } from '../hooks/useEventAnalytics';
import { useEventContext } from '../hooks/useEventContext';
import { downloadCSV } from '../utils/exportToCSV';
import { NextEventCard } from './NextEventCard';
import { WeatherOpportunityWidget } from './WeatherOpportunityWidget';

// Paletas editoriales LINDA para los gráficos
const PRICING_COLORS = {
  Gratuito: '#10B981', // Verde Esmeralda
  Pago: '#FFB800',     // Dorado LINDA (serie secundaria)
};

const BAR_COLOR = '#FF4518';         // Coral LINDA (barras principales)
const RADAR_COLOR = '#FF4518';       // Coral LINDA (radar principal)
const GRID_COLOR = '#27272D';        // Borde sutil carbón
const TOOLTIP_BG = '#1C1C21';        // Superficie elevada carbón
const AXIS_TICK_COLOR = '#A1A1AA';   // Ink muted
const AXIS_SUBTLE_COLOR = '#7A7A85'; // Ink subtle

/**
 * Retorna la fecha actual en formato DD/MM/YYYY asegurando fidelidad ejecutiva.
 * Ej: '02/09/2026'
 */
const getExecutiveFormattedDate = () => {
  const d = new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
};

/**
 * Componente Visual: Dashboard Cultural de EvenGo (Vista Inmersiva /radar-cultural)
 *
 * Consume el contexto global de eventos y el motor analítico `useEventAnalytics`
 * para renderizar tarjetas KPI e indicadores gráficos interactivos con Recharts.
 * Ofrece exportación multimodal: CSV (datos tabulares crudos) y PDF (Reporte Ejecutivo Corporativo
 * estilizado para impresión A4 mediante window.print() y @media print).
 */
export function Dashboard() {
  // Consumo del estado global para reutilizar la data en memoria sin re-fetchear
  const { events, loading, error, usingMocks, retry } = useEventContext();

  // Invocación del Motor Analítico
  const { pricingStats, topLocations, categoryStats, kpis } = useEventAnalytics(events);

  // Control de estado para el dropdown de exportación
  const [isExportOpen, setIsExportOpen] = useState(false);
  const exportMenuRef = useRef(null);

  // Fecha actual calculada para el reporte ejecutivo
  const executiveDate = getExecutiveFormattedDate();

  // Métricas analíticas secundarias para contextualizar los KPIs superiores
  const freeCount = pricingStats.find((item) => item.name === 'Gratuito')?.value ?? 0;
  const leaderCount = topLocations.length > 0 ? topLocations[0].count : 0;
  const leaderNeighborhoodShare = kpis.totalEvents > 0
    ? Math.round((leaderCount / kpis.totalEvents) * 100)
    : 0;

  // Manejo de accesibilidad y cierre al hacer clic fuera o presionar 'Escape'
  useEffect(() => {
    if (!isExportOpen) return;

    const handleClickOutside = (event) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) {
        setIsExportOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsExportOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isExportOpen]);

  // Manejador: Exportar CSV
  const handleExportCSV = () => {
    setIsExportOpen(false);
    downloadCSV(events, 'evengo-radar-cultural.csv');
  };

  // Manejador: Descargar Reporte Ejecutivo en PDF (window.print() estilizado)
  const handlePrintPDF = () => {
    setIsExportOpen(false);
    const originalTitle = document.title;
    const fileDateTag = executiveDate.replace(/\//g, '-');
    document.title = `EvenGo_Reporte_Ejecutivo_RadarCultural_${fileDateTag}`;

    // Despacho asíncrono para garantizar que el menú dropdown se cierre en el DOM antes de invocar print()
    setTimeout(() => {
      window.print();
      // Restauración limpia del título original de la pestaña
      setTimeout(() => {
        document.title = originalTitle;
      }, 1000);
    }, 150);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink-primary pb-20 print:pb-6 print:bg-canvas">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 print:px-0 print:pt-2">

        {/* ── Encabezado Corporativo Exclusivo para Impresión / PDF ─────────────── */}
        <header className="hidden print:block mb-6 border-b-2 border-brand-primary pb-4">
          <div className="flex items-start justify-between">
            {/* Identidad de Marca EvenGo */}
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-[#FFB800] via-[#FF4518] to-[#E11D74] flex items-center justify-center text-2xl shadow-sm border border-brand-primary/50">
                🗺️
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black tracking-tight text-white">
                    Even<span className="text-brand-primary">Go</span>
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-gold/15 text-brand-gold border border-brand-gold/30 uppercase tracking-widest">
                    Reporte Ejecutivo
                  </span>
                </div>
                <h1 className="text-xl font-extrabold text-ink-primary mt-1">
                  Radar Cultural — Diagnóstico y Métricas Estratégicas
                </h1>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Observatorio de Dinámicas Culturales y Agenda Urbana · Ciudad Autónoma de Buenos Aires
                </p>
              </div>
            </div>

            {/* Metadatos Ejecutivos de Emisión */}
            <div className="text-right text-xs text-ink-secondary space-y-1 bg-surface p-3 rounded-xl border border-border-subtle">
              <div>
                <span className="text-ink-muted font-medium">Fecha de Emisión: </span>
                <span className="font-bold text-white tracking-wide">{executiveDate}</span>
              </div>
              <div>
                <span className="text-ink-muted font-medium">Eventos Auditados: </span>
                <span className="font-bold text-brand-gold">{kpis.totalEvents}</span>
              </div>
              <div>
                <span className="text-ink-muted font-medium">Ámbito: </span>
                <span className="font-semibold text-ink-primary">Buenos Aires (CABA)</span>
              </div>
            </div>
          </div>
        </header>

        {/* ── Encabezado Interactivo en Pantalla (Oculto al Imprimir) ───────────── */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 border-b border-border-subtle pb-6 no-print print:hidden">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:text-brand-primary-hover transition-colors mb-2"
            >
              ← Volver a la Agenda
            </Link>
            <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              Radar Cultural 📊
            </h1>
            <p className="text-ink-muted text-sm mt-1">
              Visualización analítica en tiempo real · {events.length} eventos en catálogo
            </p>
          </div>

          {/* Acciones de Encabezado (Badge Mocks + Dropdown de Exportación) */}
          <div className="flex flex-wrap items-center gap-3">
            {usingMocks && (
              <div className="bg-surface-elevated border border-border-subtle text-yellow-300 text-xs px-3 py-1.5 rounded-lg flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-yellow-300 animate-pulse" />
                Modo Mocks Activado
              </div>
            )}

            {/* Dropdown de Exportación Ejecutivo (CSV / PDF) */}
            <div className="relative" ref={exportMenuRef}>
              <button
                type="button"
                onClick={() => setIsExportOpen((prev) => !prev)}
                disabled={events.length === 0}
                aria-expanded={isExportOpen}
                aria-haspopup="menu"
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all flex items-center gap-2.5 border shadow-sm ${
                  isExportOpen
                    ? 'bg-brand-primary text-white border-brand-primary ring-2 ring-brand-primary/30'
                    : 'bg-surface-elevated hover:bg-surface-hover active:scale-95 text-ink-primary border-border-subtle hover:border-border-strong'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                title="Opciones de exportación de datos y reportes ejecutivos"
              >
                <Download className={`w-4 h-4 ${isExportOpen ? 'text-white' : 'text-brand-primary'}`} />
                <span>Exportar</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-ink-muted transition-transform duration-200 ${
                    isExportOpen ? 'rotate-180 text-white' : ''
                  }`}
                />
              </button>

              {/* Panel Flotante del Menú de Exportación */}
              {isExportOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-72 rounded-2xl bg-surface-elevated/95 backdrop-blur-xl border border-border-subtle shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150"
                >
                  <div className="px-3 py-2 border-b border-border-subtle mb-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      Opciones de Exportación
                    </p>
                  </div>

                  {/* Opción 1: Descargar Reporte PDF */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handlePrintPDF}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-xs sm:text-sm text-ink-primary hover:text-white hover:bg-brand-primary/15 active:bg-brand-primary/25 flex items-start gap-3 transition-colors group"
                  >
                    <div className="p-2 rounded-lg bg-brand-primary/10 border border-brand-primary/25 text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-colors mt-0.5">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold flex items-center justify-between">
                        <span>Descargar Reporte PDF</span>
                        <span className="text-[10px] bg-brand-primary/20 text-brand-primary font-medium px-1.5 py-0.5 rounded">
                          PDF
                        </span>
                      </div>
                      <p className="text-[11px] text-ink-muted mt-0.5 leading-tight">
                        Reporte corporativo estilizado con KPIs y métricas (A4)
                      </p>
                    </div>
                  </button>

                  {/* Opción 2: Exportar Datos CSV */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleExportCSV}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-xs sm:text-sm text-ink-primary hover:text-white hover:bg-emerald-600/20 active:bg-emerald-600/30 flex items-start gap-3 transition-colors group mt-1"
                  >
                    <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors mt-0.5">
                      <Table className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold flex items-center justify-between">
                        <span>Exportar CSV</span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-medium px-1.5 py-0.5 rounded">
                          CSV
                        </span>
                      </div>
                      <p className="text-[11px] text-ink-muted mt-0.5 leading-tight">
                        Dataset tabular ({events.length} registros) para hojas de cálculo
                      </p>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>


        {/* Estado de Carga / Error */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-ink-muted text-sm">Procesando métricas culturales...</p>
          </div>
        ) : error && events.length === 0 ? (
          <div className="bg-red-500/10 border border-red-500/20 text-red-300 p-6 rounded-xl text-center my-8">
            <p className="font-semibold mb-2">Error al cargar datos del Radar</p>
            <button
              onClick={retry}
              className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-500 transition-colors"
            >
              Reintentar
            </button>
          </div>
        ) : (
          <>
            {/* ── Widget Analítico: Índice de Clima y Oportunidad ──────────── */}
            <div className="print-break-inside-avoid print:mb-4">
              <WeatherOpportunityWidget events={events} />
            </div>

            {/* ── Fila Superior de Tarjetas KPI ───────────────────────────── */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 print:grid-cols-4 gap-4 print:gap-3 mb-8 print:mb-6 print-break-inside-avoid">
              {/* Card 1: Total Eventos */}
              <div className="flex flex-col justify-between h-full p-6 print:p-4 bg-surface rounded-2xl border border-border-subtle print-card-border shadow-lg print-break-inside-avoid">
                {/* Top */}
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted font-medium text-sm">Total Eventos</span>
                  <span className="text-xl">🎟️</span>
                </div>

                {/* Centro (Métrica) */}
                <div className="my-auto py-2">
                  <span className="text-2xl lg:text-3xl font-bold text-white tracking-tight block">
                    {kpis.totalEvents}
                  </span>
                </div>

                {/* Bottom */}
                <div className="border-t border-border-subtle pt-3 mt-4 print:mt-2 print:pt-2">
                  <p className="text-xs text-ink-muted truncate">
                    Sincronizado con portal GCBA
                  </p>
                </div>
              </div>

              {/* Card 2: Barrio Líder */}
              <div className="flex flex-col justify-between h-full p-6 print:p-4 bg-surface rounded-2xl border border-border-subtle print-card-border shadow-lg print-break-inside-avoid">
                {/* Top */}
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted font-medium text-sm">Barrio Líder</span>
                  <span className="text-xl">📍</span>
                </div>

                {/* Centro (Métrica) */}
                <div className="my-auto py-2 min-w-0">
                  <span
                    className="text-2xl lg:text-3xl font-bold text-white tracking-tight truncate block"
                    title={kpis.topNeighborhood}
                  >
                    {kpis.topNeighborhood}
                  </span>
                </div>

                {/* Bottom */}
                <div className="border-t border-border-subtle pt-3 mt-4 print:mt-2 print:pt-2">
                  <p className="text-xs text-ink-muted truncate">
                    {leaderNeighborhoodShare > 0
                      ? `Concentra el ${leaderNeighborhoodShare}% de la agenda cultural`
                      : 'Mayor concentración cultural'}
                  </p>
                </div>
              </div>

              {/* Card 3: % Eventos Gratis */}
              <div className="flex flex-col justify-between h-full p-6 print:p-4 bg-surface rounded-2xl border border-border-subtle print-card-border shadow-lg print-break-inside-avoid">
                {/* Top */}
                <div className="flex items-center justify-between">
                  <span className="text-ink-muted font-medium text-sm">Eventos Gratis</span>
                  <span className="text-xl">💰</span>
                </div>

                {/* Centro (Métrica) */}
                <div className="my-auto py-2">
                  <span className="text-2xl lg:text-3xl font-bold text-brand-gold tracking-tight block">
                    {kpis.freePercentage}
                  </span>
                </div>

                {/* Bottom */}
                <div className="border-t border-border-subtle pt-3 mt-4 print:mt-2 print:pt-2">
                  <p className="text-xs text-ink-muted truncate">
                    {freeCount > 0
                      ? `${freeCount} opciones de acceso libre en cartelera`
                      : 'Opciones de acceso libre en cartelera'}
                  </p>
                </div>
              </div>

              {/* Card 4: Próximo Evento (Interactivo con micro-interacciones) */}
              <div className="print-break-inside-avoid">
                <NextEventCard event={kpis.nextEventItem || { title: kpis.nextEvent }} />
              </div>
            </section>

            {/* ── Grid de Gráficos Recharts ───────────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 print:grid-cols-3 gap-6 print:gap-4">

              {/* 1. PieChart: Gratuitos vs Pagos */}
              <article className="bg-surface border border-border-subtle print-card-border p-6 print:p-4 rounded-2xl shadow-xl print-break-inside-avoid">
                <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                  🏷️ Distribución por Precio
                </h2>
                <p className="text-xs text-ink-muted mb-4">
                  Proporción de eventos culturales de acceso libre vs entrada paga
                </p>

                <div className="w-full h-80 print:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pricingStats}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={95}
                        innerRadius={55}
                        paddingAngle={6}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {pricingStats.map((entry) => (
                          <Cell
                            key={`cell-${entry.name}`}
                            fill={PRICING_COLORS[entry.name] || AXIS_SUBTLE_COLOR}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val) => [`${val} eventos`, 'Total']}
                        contentStyle={{ backgroundColor: TOOLTIP_BG, borderColor: GRID_COLOR, color: '#FAFAFA', borderRadius: '12px' }}
                      />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </article>

              {/* 2. BarChart: Top 5 Barrios */}
              <article className="bg-surface border border-border-subtle print-card-border p-6 print:p-4 rounded-2xl shadow-xl print-break-inside-avoid">
                <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                  📍 Top 5 Barrios Culturales
                </h2>
                <p className="text-xs text-ink-muted mb-4">
                  Barrios con mayor concentración de oferta de eventos
                </p>

                <div className="w-full h-80 print:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={topLocations}
                      margin={{ top: 10, right: 30, left: 0, bottom: 25 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} opacity={0.8} />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: AXIS_TICK_COLOR, fontSize: 12 }}
                        interval={0}
                        angle={-15}
                        textAnchor="end"
                      />
                      <YAxis allowDecimals={false} tick={{ fill: AXIS_TICK_COLOR }} />
                      <Tooltip
                        formatter={(val) => [`${val} eventos`, 'Eventos']}
                        contentStyle={{ backgroundColor: TOOLTIP_BG, borderColor: GRID_COLOR, color: '#FAFAFA', borderRadius: '12px' }}
                      />
                      <Bar
                        dataKey="count"
                        name="Eventos"
                        fill={BAR_COLOR}
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </article>

              {/* 3. RadarChart: Ecosistema Temático */}
              <article className="bg-surface border border-border-subtle print-card-border p-6 print:p-4 rounded-2xl shadow-xl col-span-1 md:col-span-2 lg:col-span-1 print:col-span-1 print-break-inside-avoid">
                <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                  🕸️ Ecosistema Temático
                </h2>
                <p className="text-xs text-ink-muted mb-4">
                  Distribución de eventos por las 6 principales categorías
                </p>

                <div className="w-full h-80 print:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="75%" data={categoryStats}>
                      <PolarGrid stroke={GRID_COLOR} />
                      <PolarAngleAxis dataKey="name" tick={{ fill: AXIS_TICK_COLOR, fontSize: 11 }} />
                      <PolarRadiusAxis angle={30} stroke={GRID_COLOR} tick={{ fill: AXIS_SUBTLE_COLOR, fontSize: 10 }} />
                      <Radar
                        name="Eventos"
                        dataKey="count"
                        stroke={RADAR_COLOR}
                        fill={RADAR_COLOR}
                        fillOpacity={0.45}
                      />
                      <Tooltip
                        formatter={(val) => [`${val} eventos`, 'Cantidad']}
                        contentStyle={{ backgroundColor: TOOLTIP_BG, borderColor: GRID_COLOR, color: '#FAFAFA', borderRadius: '12px' }}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </article>

            </div>

            {/* ── Pie de Página Corporativo Exclusivo para Reporte Ejecutivo en PDF ── */}
            <footer className="hidden print:flex flex-col sm:flex-row items-center justify-between mt-10 pt-4 border-t border-border-subtle text-xs text-ink-muted print-break-inside-avoid">
              <div className="flex items-center gap-2">
                <span className="font-bold text-ink-primary">EvenGo Buenos Aires</span>
                <span>·</span>
                <span>Plataforma de Inteligencia y Descubrimiento Cultural</span>
              </div>
              <div className="text-right text-ink-muted mt-1 sm:mt-0">
                <span>Reporte Oficial emitido el {executiveDate} · Confidencial / Uso Ejecutivo</span>
              </div>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
