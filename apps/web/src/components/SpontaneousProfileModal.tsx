'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Briefcase, UserPlus, X } from 'lucide-react';
import { Badge } from '@qapro/ui';
import { SpontaneousProfileForm } from '@/components/SpontaneousProfileForm';

interface SpontaneousProfileModalProps {
  title: string;
  subtitle: string;
  triggerLabel?: string;
  variant?: 'hero' | 'banner';
}

export function SpontaneousProfileModal({
  title,
  subtitle,
  triggerLabel,
  variant = 'hero',
}: SpontaneousProfileModalProps) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <>
      {variant === 'hero' ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group inline-flex items-center gap-2.5 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-xl hover:shadow-primary/25 active:translate-y-0"
        >
          <UserPlus className="h-4 w-4" />
          <span>{triggerLabel ?? title}</span>
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      ) : (
        <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card/90 to-card p-8 shadow-xl shadow-primary/5 backdrop-blur-xl sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="max-w-xl space-y-2">
              <Badge variant="outline" className="border-primary/30 bg-primary/10 text-primary">
                <Briefcase className="h-3 w-3" />
                QA Pro Talent
              </Badge>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="group inline-flex shrink-0 items-center gap-2.5 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-xl hover:shadow-primary/25 active:translate-y-0"
            >
              <UserPlus className="h-4 w-4" />
              <span>{triggerLabel ?? title}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {open && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="spontaneous-modal-title"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-background/70 backdrop-blur-md"
            />

            {/* Modal Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-border/70 bg-card/95 shadow-2xl shadow-primary/10 backdrop-blur-2xl"
            >
              {/* Sticky Header */}
              <div className="flex items-start justify-between gap-4 border-b border-border/60 bg-gradient-to-r from-primary/[0.06] to-transparent px-6 py-5 sm:px-8">
                <div>
                  <Badge
                    variant="outline"
                    className="mb-2 border-primary/30 bg-primary/10 text-primary"
                  >
                    <Briefcase className="h-3 w-3" />
                    QA Pro Talent
                  </Badge>
                  <h2
                    id="spontaneous-modal-title"
                    className="text-xl font-extrabold tracking-tight sm:text-2xl"
                  >
                    {title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fermer"
                  className="rounded-xl border border-border/60 bg-background/60 p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <div className="overflow-y-auto px-6 py-6 sm:px-8 sm:py-7">
                <SpontaneousProfileForm onSuccess={() => setOpen(false)} />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
