// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import Navbar from './Navbar';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('Navbar Component - Scroll Transparency & Cleanup', () => {
  let container = null;
  let root = null;

  const setScrollY = (value) => {
    Object.defineProperty(window, 'scrollY', {
      value,
      writable: true,
      configurable: true,
    });
  };

  beforeEach(() => {
    setScrollY(0);
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    container = null;
    setScrollY(0);
    vi.restoreAllMocks();
  });

  it('muestra fondo y borde transparentes cuando scrollY === 0', async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      );
    });

    const bar = container.querySelector('header > div');
    expect(bar).not.toBeNull();
    expect(bar.classList.contains('bg-transparent')).toBe(true);
    expect(bar.classList.contains('border-transparent')).toBe(true);
    expect(bar.classList.contains('border-border-subtle')).toBe(false);
  });

  it('aplica fondo translúcido con blur y borde sutil al hacer scroll (> 16px) y vuelve a transparente arriba', async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      );
    });

    const bar = container.querySelector('header > div');
    expect(bar.classList.contains('bg-transparent')).toBe(true);

    await act(async () => {
      setScrollY(32);
      window.dispatchEvent(new Event('scroll'));
    });

    expect(bar.classList.contains('bg-canvas/85')).toBe(true);
    expect(bar.classList.contains('backdrop-blur-md')).toBe(true);
    expect(bar.classList.contains('border-border-subtle')).toBe(true);
    expect(bar.classList.contains('bg-transparent')).toBe(false);

    await act(async () => {
      setScrollY(0);
      window.dispatchEvent(new Event('scroll'));
    });

    expect(bar.classList.contains('bg-transparent')).toBe(true);
    expect(bar.classList.contains('border-transparent')).toBe(true);
    expect(bar.classList.contains('border-border-subtle')).toBe(false);
  });

  it('limpia el listener de scroll al desmontarse', async () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    const removeSpy = vi.spyOn(window, 'removeEventListener');

    await act(async () => {
      root.render(
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      );
    });

    const scrollCall = addSpy.mock.calls.find(([event]) => event === 'scroll');
    expect(scrollCall).toBeTruthy();
    const registeredHandler = scrollCall[1];

    await act(async () => {
      root.unmount();
    });

    expect(removeSpy).toHaveBeenCalledWith('scroll', registeredHandler);
  });
});
