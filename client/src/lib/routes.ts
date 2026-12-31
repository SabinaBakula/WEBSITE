import { createContext } from 'react';

export function normalisePath(path: string): string {
  return path === '/' ? '/' : path.replace(/\/+$/, '') || '/';
}
export const RoutePathContext = createContext('/');

/** Preserve document routes and assets on user sites and project subdirectories. */
export function sitePath(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  if (typeof document === 'undefined') return path;
  const configured = document.documentElement.dataset.basePath;
  if (configured && configured !== 'auto') return configured + path.slice(1);
  const savedPath = document.getElementById('root')?.dataset.ssrPath;
  const prefix = savedPath && !['/', '/404', '__SSR_PATH__'].includes(savedPath) ? '../' : './';
  return prefix + path.slice(1);
}

export function contactReturnUrl(origin: string): string {
  if (typeof window === 'undefined') return origin ? `${origin.replace(/\/+$/, '')}/thank-you/` : '';
  return new URL(sitePath('/thank-you/'), window.location.href).href;
}
