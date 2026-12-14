'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { cn } from '@unipal/ui';
import { Icon, type IconName } from './icons';

const DrawerContext = createContext<() => void>(() => {});
/** Closes the drawer the component sits in, e.g. after a form saved. */
export const useCloseDrawer = () => useContext(DrawerContext);

/** A side panel for forms: opens over the page from the end side, closes on Esc, the backdrop or ✕. */
export function Drawer({ label, icon = 'plus', title, description, variant = 'accent', children }: { label: string; icon?: IconName; title: string; description?: string; variant?: 'accent' | 'outline'; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex h-11 items-center gap-2 rounded-xl px-4 text-[15px] font-semibold whitespace-nowrap transition-colors',
          variant === 'accent' ? 'bg-accent text-accent-foreground shadow-sm hover:bg-accent-strong' : 'border border-border-strong bg-surface-raised hover:bg-surface',
        )}
      >
        <Icon name={icon} className="size-4" />
        {label}
      </button>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal aria-label={title}>
          <div className="absolute inset-0 bg-ink-950/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 end-0 flex w-full max-w-[560px] flex-col bg-surface-raised shadow-2xl">
            <header className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
              <div>
                <h2 className="text-lg font-bold">{title}</h2>
                {description && <p className="mt-0.5 text-sm text-foreground-muted">{description}</p>}
              </div>
              <button type="button" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full hover:bg-surface" aria-label="إغلاق">
                <Icon name="close" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <DrawerContext.Provider value={() => setOpen(false)}>{children}</DrawerContext.Provider>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** A labelled group of fields inside a form. */
export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="grid gap-3 border-b border-border pb-5 last:border-0">
      <legend className="mb-3 text-xs font-bold tracking-wide text-foreground-muted">{title}</legend>
      {children}
    </fieldset>
  );
}
