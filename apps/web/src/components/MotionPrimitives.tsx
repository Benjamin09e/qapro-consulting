'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { QUALIOPI_V10 } from '@qapro/shared';

export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [value, setValue] = React.useState(0);

  React.useEffect(() => {
    const duration = 900;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * progress));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <span>
      {value}
      {suffix}
    </span>
  );
}

export function QualiopiCountdown() {
  const t = useTranslations('countdown');
  const [timeLeft, setTimeLeft] = React.useState<{
    days: number;
    hours: number;
    minutes: number;
  } | null>(null);

  React.useEffect(() => {
    const targetMs = new Date(QUALIOPI_V10.mandatoryAuditDate).getTime();
    const update = () => {
      const diff = Math.max(0, targetMs - Date.now());
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      setTimeLeft({ days, hours, minutes });
    };
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, []);

  if (!timeLeft) {
    return <span className="text-sm text-muted-foreground">{t('calculating')}</span>;
  }

  return (
    <div className="flex items-center gap-3 font-mono text-sm sm:text-base" aria-label={t('ariaLabel')}>
      <div className="rounded-lg bg-primary/10 px-3 py-1.5 text-center">
        <span className="font-bold text-primary">{timeLeft.days}</span>
        <span className="ml-1 text-xs text-muted-foreground">{t('days')}</span>
      </div>
      <div className="rounded-lg bg-primary/10 px-3 py-1.5 text-center">
        <span className="font-bold text-primary">{timeLeft.hours}</span>
        <span className="ml-1 text-xs text-muted-foreground">{t('hours')}</span>
      </div>
      <div className="rounded-lg bg-primary/10 px-3 py-1.5 text-center">
        <span className="font-bold text-primary">{timeLeft.minutes}</span>
        <span className="ml-1 text-xs text-muted-foreground">{t('minutes')}</span>
      </div>
    </div>
  );
}
