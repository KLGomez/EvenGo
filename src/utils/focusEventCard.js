export const HIGHLIGHT_CLASS = 'event-card-highlight';
export const DEFAULT_HIGHLIGHT_DURATION_MS = 3000;
export const DEFAULT_RETRY_DELAYS_MS = [60, 160, 380];

let activeHighlight = null;
const activeRetryTimers = new Set();

/**
 * Extrae y normaliza el ID base de un evento desde múltiples formatos:
 * '#event-123', 'event-123', '/eventos/123', '#/eventos/123', '123', 123,
 * URLs completas con hash o '/eventos/:id', o un objeto { id, anchorLink }.
 *
 * @param {string|number|Object|null|undefined} target
 * @returns {string|null}
 */
export function extractEventId(target) {
  if (target === null || target === undefined) return null;

  let rawTarget = target;
  if (typeof target === 'object') {
    rawTarget = target.id ?? target.anchorLink ?? '';
  }

  let raw = String(rawTarget).trim();
  if (!raw) return null;

  const isAbsoluteHttp = /^https?:\/\//i.test(raw);
  if (isAbsoluteHttp && !raw.includes('#') && !raw.includes('/eventos/')) {
    return null;
  }

  if (raw.includes('#')) {
    raw = raw.slice(raw.indexOf('#') + 1);
  }

  if (raw.includes('/eventos/')) {
    raw = raw.split('/eventos/')[1] || '';
  }

  raw = raw.replace(/^\/+/, '').split('/')[0].split('?')[0].split('#')[0].trim();

  if (raw.startsWith('event-')) {
    raw = raw.slice('event-'.length).trim();
  }

  if (!raw) return null;

  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/**
 * Determina si un href corresponde a un enlace interno/ancla de evento en EvenGo.
 *
 * @param {string|null|undefined} href
 * @returns {boolean}
 */
export function isEventLinkTarget(href) {
  if (!href || typeof href !== 'string') return false;
  const trimmed = href.trim();
  if (!trimmed || trimmed === '#') return false;

  if (/^https?:\/\//i.test(trimmed)) {
    return (
      (trimmed.includes('/eventos/') || trimmed.includes('#event-')) &&
      extractEventId(trimmed) !== null
    );
  }

  return extractEventId(trimmed) !== null;
}

/**
 * Busca de forma segura el elemento de la tarjeta en el DOM usando getElementById
 * (sin selectores CSS dinámicos propensos a fallar con caracteres especiales).
 * Incluye fallback seguro por coincidencia textual solo cuando se pasa un título plano.
 *
 * @param {string|number|Object|null|undefined} targetOrId
 * @param {Document|null} [doc]
 * @returns {HTMLElement|null}
 */
export function findEventCardElement(
  targetOrId,
  doc = typeof document !== 'undefined' ? document : null
) {
  if (!doc || typeof doc.getElementById !== 'function') return null;

  const cleanId = extractEventId(targetOrId);
  if (!cleanId) return null;

  const directMatch = doc.getElementById(`event-${cleanId}`) || doc.getElementById(cleanId);
  if (directMatch) return directMatch;

  const rawString = typeof targetOrId === 'string' ? targetOrId.trim() : '';
  const isPlainTextTitle =
    Boolean(rawString) &&
    !rawString.includes('#') &&
    !rawString.includes('/eventos/') &&
    !rawString.startsWith('event-') &&
    !/^\d+$/.test(cleanId) &&
    cleanId.length >= 3;

  if (isPlainTextTitle && typeof doc.getElementsByTagName === 'function') {
    const normalizedQuery = cleanId.toLowerCase().replace(/[-_]/g, ' ');
    const articles = doc.getElementsByTagName('article');
    for (let i = 0; i < articles.length; i += 1) {
      const article = articles[i];
      if (
        article.id &&
        article.id.startsWith('event-') &&
        article.textContent &&
        article.textContent.toLowerCase().includes(normalizedQuery)
      ) {
        return article;
      }
    }
  }

  return null;
}

/**
 * Indica si la ruta actual corresponde a la vista principal de agenda.
 *
 * @param {Window|null} [win]
 * @returns {boolean}
 */
export function isOnAgendaView(win = typeof window !== 'undefined' ? window : null) {
  if (!win || !win.location) return true;
  const { pathname } = win.location;
  return pathname === '/' || pathname.startsWith('/eventos');
}

/**
 * Limpia de inmediato cualquier resaltado y timer de reintento activo.
 */
export function clearActiveHighlight() {
  for (const timerId of activeRetryTimers) {
    clearTimeout(timerId);
  }
  activeRetryTimers.clear();

  if (activeHighlight) {
    clearTimeout(activeHighlight.timerId);
    activeHighlight.element?.classList?.remove(HIGHLIGHT_CLASS);
    activeHighlight = null;
  }
}

/**
 * Centraliza la navegación hacia la agenda (opcional), limpieza de filtros (opcional),
 * búsqueda segura en DOM, scroll suave y resaltado con .event-card-highlight sin solapamientos.
 *
 * @param {string|number|Object} target
 * @param {Object} [options]
 * @param {Function} [options.resetFilters]
 * @param {Function} [options.onChangeView]
 * @param {Function} [options.onNotFound]
 * @param {number} [options.highlightDurationMs=3000]
 * @param {number} [options.initialDelayMs=0]
 * @param {number[]} [options.retryDelaysMs=[60, 160, 380]]
 * @param {Document|null} [options.doc]
 * @param {Window|null} [options.win]
 * @returns {Function} Función de limpieza para cancelar timers y remover highlight al desmontar.
 */
export function focusEventCard(target, options = {}) {
  const {
    resetFilters,
    onChangeView,
    onNotFound,
    highlightDurationMs = DEFAULT_HIGHLIGHT_DURATION_MS,
    initialDelayMs = 0,
    retryDelaysMs = DEFAULT_RETRY_DELAYS_MS,
    doc = typeof document !== 'undefined' ? document : null,
    win = typeof window !== 'undefined' ? window : null,
  } = options;

  const cleanId = extractEventId(target);
  if (!cleanId) return () => {};

  for (const timerId of activeRetryTimers) {
    clearTimeout(timerId);
  }
  activeRetryTimers.clear();

  const localTimers = new Set();
  let localHighlightTimer = null;
  let highlightedElement = null;
  let filtersCleared = false;
  let settled = false;

  const cancelLocalRetries = () => {
    for (const timerId of localTimers) {
      clearTimeout(timerId);
      activeRetryTimers.delete(timerId);
    }
    localTimers.clear();
  };

  const applyHighlight = (el) => {
    settled = true;
    cancelLocalRetries();

    if (activeHighlight) {
      clearTimeout(activeHighlight.timerId);
      if (activeHighlight.element !== el) {
        activeHighlight.element?.classList?.remove(HIGHLIGHT_CLASS);
      }
      activeHighlight = null;
    }

    el.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    el.classList?.add(HIGHLIGHT_CLASS);

    highlightedElement = el;
    const timerId = setTimeout(() => {
      el.classList?.remove(HIGHLIGHT_CLASS);
      if (activeHighlight && activeHighlight.timerId === timerId) {
        activeHighlight = null;
      }
      if (localHighlightTimer === timerId) {
        localHighlightTimer = null;
      }
    }, highlightDurationMs);

    localHighlightTimer = timerId;
    activeHighlight = { element: el, timerId };
  };

  const triggerResetFiltersOnce = () => {
    if (!filtersCleared && typeof resetFilters === 'function') {
      filtersCleared = true;
      resetFilters();
    }
  };

  const scheduleRetries = (allowFilterResetOnMiss) => {
    if (!Array.isArray(retryDelaysMs) || retryDelaysMs.length === 0) {
      onNotFound?.(cleanId);
      return;
    }

    retryDelaysMs.forEach((delay, index) => {
      const isLastAttempt = index === retryDelaysMs.length - 1;
      const timerId = setTimeout(() => {
        localTimers.delete(timerId);
        activeRetryTimers.delete(timerId);
        if (settled) return;

        const el = findEventCardElement(target, doc);
        if (el) {
          applyHighlight(el);
          return;
        }

        if (allowFilterResetOnMiss && index === 0) {
          triggerResetFiltersOnce();
        }

        if (isLastAttempt) {
          onNotFound?.(cleanId);
        }
      }, delay);

      localTimers.add(timerId);
      activeRetryTimers.add(timerId);
    });
  };

  const cleanup = () => {
    settled = true;
    cancelLocalRetries();

    if (localHighlightTimer !== null) {
      clearTimeout(localHighlightTimer);
      if (!activeHighlight || activeHighlight.timerId === localHighlightTimer) {
        highlightedElement?.classList?.remove(HIGHLIGHT_CLASS);
        activeHighlight = null;
      }
      localHighlightTimer = null;
    }
  };

  if (!isOnAgendaView(win)) {
    if (typeof onChangeView === 'function') {
      onChangeView(cleanId);
      scheduleRetries(true);
      return cleanup;
    }

    if (win && win.location) {
      win.location.href = `/#event-${cleanId}`;
    }
    return () => {};
  }

  if (initialDelayMs <= 0) {
    const immediateEl = findEventCardElement(target, doc);
    if (immediateEl) {
      applyHighlight(immediateEl);
      return cleanup;
    }

    triggerResetFiltersOnce();
    scheduleRetries(false);
    return cleanup;
  }

  const initialTimerId = setTimeout(() => {
    localTimers.delete(initialTimerId);
    activeRetryTimers.delete(initialTimerId);
    if (settled) return;

    const el = findEventCardElement(target, doc);
    if (el) {
      applyHighlight(el);
      return;
    }

    triggerResetFiltersOnce();
    scheduleRetries(false);
  }, initialDelayMs);

  localTimers.add(initialTimerId);
  activeRetryTimers.add(initialTimerId);

  return cleanup;
}
