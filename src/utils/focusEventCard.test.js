// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  HIGHLIGHT_CLASS,
  extractEventId,
  isEventLinkTarget,
  findEventCardElement,
  focusEventCard,
  clearActiveHighlight,
} from './focusEventCard';

describe('focusEventCard utility', () => {
  const createdNodes = [];

  const createCard = (id, text = 'Evento de prueba') => {
    const el = document.createElement('article');
    el.id = id;
    el.textContent = text;
    el.scrollIntoView = vi.fn();
    document.body.appendChild(el);
    createdNodes.push(el);
    return el;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    clearActiveHighlight();
    while (createdNodes.length > 0) {
      createdNodes.pop()?.remove();
    }
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('extractEventId', () => {
    it('extrae el ID limpio desde todos los formatos soportados', () => {
      expect(extractEventId('#event-123')).toBe('123');
      expect(extractEventId('event-123')).toBe('123');
      expect(extractEventId('/eventos/123')).toBe('123');
      expect(extractEventId('#/eventos/123')).toBe('123');
      expect(extractEventId('123')).toBe('123');
      expect(extractEventId(123)).toBe('123');
      expect(extractEventId('https://evengo.app/#event-42')).toBe('42');
      expect(extractEventId('https://evengo.app/radar-cultural#/eventos/77?ref=ai')).toBe('77');
      expect(extractEventId('https://evengo.app/eventos/99?utm=1')).toBe('99');
      expect(extractEventId({ id: 15 })).toBe('15');
      expect(extractEventId({ anchorLink: '#event-25' })).toBe('25');
    });

    it('retorna null para entradas inválidas o URLs externas sin ancla de evento', () => {
      expect(extractEventId(null)).toBeNull();
      expect(extractEventId(undefined)).toBeNull();
      expect(extractEventId('')).toBeNull();
      expect(extractEventId('   ')).toBeNull();
      expect(extractEventId('#')).toBeNull();
      expect(extractEventId('#event-')).toBeNull();
      expect(extractEventId('/eventos/')).toBeNull();
      expect(extractEventId('https://buenosaires.gob.ar/agenda')).toBeNull();
    });
  });

  describe('isEventLinkTarget', () => {
    it('distingue enlaces internos de eventos vs enlaces externos o vacíos', () => {
      expect(isEventLinkTarget('#event-42')).toBe(true);
      expect(isEventLinkTarget('#/eventos/77')).toBe(true);
      expect(isEventLinkTarget('/eventos/77')).toBe(true);
      expect(isEventLinkTarget('event-42')).toBe(true);
      expect(isEventLinkTarget('https://evengo.app/eventos/10')).toBe(true);
      expect(isEventLinkTarget('https://evengo.app/#event-10')).toBe(true);

      expect(isEventLinkTarget('https://buenosaires.gob.ar/agenda')).toBe(false);
      expect(isEventLinkTarget('#')).toBe(false);
      expect(isEventLinkTarget('')).toBe(false);
      expect(isEventLinkTarget(null)).toBe(false);
    });
  });

  describe('findEventCardElement', () => {
    it('encuentra tarjetas con id="event-123" y id="123" vía getElementById', () => {
      const cardWithPrefix = createCard('event-123', 'Concierto en Usina');
      const cardWithoutPrefix = createCard('456', 'Muestra de Arte');

      expect(findEventCardElement('#event-123')).toBe(cardWithPrefix);
      expect(findEventCardElement('/eventos/123')).toBe(cardWithPrefix);
      expect(findEventCardElement('456')).toBe(cardWithoutPrefix);
    });

    it('maneja IDs con caracteres especiales sin lanzar excepciones de selector CSS', () => {
      const specialCard = createCard('event-caba:2026.[1]', 'Evento Especial');
      expect(() => findEventCardElement('#event-caba:2026.[1]')).not.toThrow();
      expect(findEventCardElement('#event-caba:2026.[1]')).toBe(specialCard);
    });
  });

  describe('focusEventCard - scroll, highlight, solapamientos y cleanup', () => {
    it('ejecuta scrollIntoView suave y aplica/remueve .event-card-highlight a los 3000ms', () => {
      const card = createCard('event-10', 'Festival de Jazz');

      focusEventCard('#event-10');

      expect(card.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });
      expect(card.classList.contains(HIGHLIGHT_CLASS)).toBe(true);

      vi.advanceTimersByTime(2999);
      expect(card.classList.contains(HIGHLIGHT_CLASS)).toBe(true);

      vi.advanceTimersByTime(1);
      expect(card.classList.contains(HIGHLIGHT_CLASS)).toBe(false);
    });

    it('evita solapamientos al enfocar dos tarjetas seguidas y extiende el tiempo al re-enfocar la misma', () => {
      const firstCard = createCard('event-1', 'Primer Evento');
      const secondCard = createCard('event-2', 'Segundo Evento');

      focusEventCard('1');
      expect(firstCard.classList.contains(HIGHLIGHT_CLASS)).toBe(true);

      vi.advanceTimersByTime(1500);
      focusEventCard('2');

      expect(firstCard.classList.contains(HIGHLIGHT_CLASS)).toBe(false);
      expect(secondCard.classList.contains(HIGHLIGHT_CLASS)).toBe(true);

      // El timer antiguo de firstCard a los 3000ms no debe afectar secondCard
      vi.advanceTimersByTime(1500);
      expect(secondCard.classList.contains(HIGHLIGHT_CLASS)).toBe(true);

      // Re-enfocar secondCard extiende su ventana otros 3000ms
      vi.advanceTimersByTime(1000);
      focusEventCard('2');
      vi.advanceTimersByTime(2500);
      expect(secondCard.classList.contains(HIGHLIGHT_CLASS)).toBe(true);

      vi.advanceTimersByTime(500);
      expect(secondCard.classList.contains(HIGHLIGHT_CLASS)).toBe(false);
    });

    it('cleanup cancela timers pendientes y limpia .event-card-highlight al desmontar', () => {
      const card = createCard('event-55', 'Teatro Colón');
      const cleanup = focusEventCard('/eventos/55');

      expect(card.classList.contains(HIGHLIGHT_CLASS)).toBe(true);
      cleanup();
      expect(card.classList.contains(HIGHLIGHT_CLASS)).toBe(false);
    });
  });

  describe('focusEventCard - callbacks resetFilters, onChangeView y onNotFound', () => {
    it('invoca resetFilters una vez si la tarjeta no está en el DOM y la resalta cuando aparece', () => {
      let card = null;
      const resetFilters = vi.fn(() => {
        setTimeout(() => {
          card = createCard('event-88', 'Milonga Bajo las Estrellas');
        }, 40);
      });

      focusEventCard('#event-88', { resetFilters });

      expect(resetFilters).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(60);
      expect(card).not.toBeNull();
      expect(card.scrollIntoView).toHaveBeenCalledTimes(1);
      expect(card.classList.contains(HIGHLIGHT_CLASS)).toBe(true);

      // Reintentos posteriores ya cancelados no vuelven a llamar scrollIntoView
      vi.advanceTimersByTime(500);
      expect(card.scrollIntoView).toHaveBeenCalledTimes(1);
    });

    it('invoca onChangeView cuando el usuario está fuera de la agenda (ej: /radar-cultural)', () => {
      let navigatedCard = null;
      const onChangeView = vi.fn((eventId) => {
        setTimeout(() => {
          navigatedCard = createCard(`event-${eventId}`, 'Recital en Palermo');
        }, 30);
      });

      const fakeWin = { location: { pathname: '/radar-cultural', href: '/radar-cultural' } };

      focusEventCard('#event-123', { onChangeView, win: fakeWin });

      expect(onChangeView).toHaveBeenCalledWith('123');
      vi.advanceTimersByTime(60);

      expect(navigatedCard).not.toBeNull();
      expect(navigatedCard.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });
      expect(navigatedCard.classList.contains(HIGHLIGHT_CLASS)).toBe(true);
    });

    it('invoca onNotFound cuando la tarjeta no aparece tras agotar los reintentos', () => {
      const onNotFound = vi.fn();

      focusEventCard('999', { onNotFound });
      vi.advanceTimersByTime(400);

      expect(onNotFound).toHaveBeenCalledWith('999');
    });
  });
});
