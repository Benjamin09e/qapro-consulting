'use client';

import * as React from 'react';
import {
  Briefcase,
  Building2,
  Download,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@qapro/ui';

export type AdminTab =
  | 'dashboard'
  | 'audits'
  | 'jobs'
  | 'applications'
  | 'profiles'
  | 'leads'
  | 'messages'
  | 'account';

export interface AdminSidebarProps {
  title: string;
  tab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  counts: {
    audits: number;
    jobs: number;
    applications: number;
    profiles: number;
    leads: number;
    messages: number;
  };
  labels: {
    dashboard: string;
    audits: string;
    jobs: string;
    applications: string;
    profiles: string;
    leads: string;
    messages: string;
    account: string;
    logout: string;
    exporting: string;
    exports: {
      applications: string;
      staffingRequests: string;
      siteAudits: string;
      profiles: string;
    };
  };
  exporting: string | null;
  onExport: (resource: string, filename: string) => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{
  id: AdminTab;
  icon: React.ComponentType<{ className?: string }>;
  countKey?: keyof AdminSidebarProps['counts'];
}> = [
  { id: 'dashboard', icon: LayoutDashboard },
  { id: 'audits', icon: ShieldCheck, countKey: 'audits' },
  { id: 'jobs', icon: Briefcase, countKey: 'jobs' },
  { id: 'applications', icon: FileText, countKey: 'applications' },
  { id: 'profiles', icon: Users, countKey: 'profiles' },
  { id: 'leads', icon: Building2, countKey: 'leads' },
  { id: 'messages', icon: Mail, countKey: 'messages' },
  { id: 'account', icon: UserCog },
];

export function AdminSidebar({
  title,
  tab,
  onTabChange,
  counts,
  labels,
  exporting,
  onExport,
  onLogout,
}: AdminSidebarProps) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const exportItems = [
    { resource: 'applications', label: labels.exports.applications },
    { resource: 'staffing-requests', label: labels.exports.staffingRequests },
    { resource: 'site-audits', label: labels.exports.siteAudits },
    { resource: 'profiles', label: labels.exports.profiles },
  ] as const;

  const handleSelect = (nextTab: AdminTab) => {
    onTabChange(nextTab);
    setMobileOpen(false);
  };

  const navContent = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 px-2">
          {!isCollapsed && (
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                QAPro Admin
              </p>
              <h2 className="truncate text-sm font-bold text-foreground">{title}</h2>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="hidden rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:inline-flex"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="space-y-1" aria-label="Admin navigation">
          {NAV_ITEMS.map(({ id, icon: Icon, countKey }) => {
            const active = tab === id;
            const count = countKey ? counts[countKey] : null;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelect(id)}
                title={isCollapsed ? labels[id] : undefined}
                className={`group flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{labels[id]}</span>}
                </span>
                {!isCollapsed && count !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active
                        ? 'bg-primary-foreground/20 text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-border pt-4">
        {!isCollapsed && (
          <div className="space-y-1.5">
            <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              CSV
            </p>
            {exportItems.map(({ resource, label }) => (
              <button
                key={resource}
                type="button"
                disabled={exporting === resource}
                onClick={() => onExport(resource, `${resource}.csv`)}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {exporting === resource ? labels.exporting : label}
                </span>
              </button>
            ))}
          </div>
        )}

        <Button
          size="sm"
          variant="outline"
          onClick={onLogout}
          className={`w-full text-rose-600 hover:bg-rose-500/10 ${
            isCollapsed ? 'justify-center px-0' : 'justify-start gap-2'
          }`}
          title={isCollapsed ? labels.logout : undefined}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span>{labels.logout}</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="flex items-center justify-between rounded-2xl border border-border/60 bg-card/90 px-4 py-3 shadow-sm backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
          <span className="text-sm font-bold">{labels[tab]}</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Toggle admin menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="rounded-2xl border border-border/60 bg-card/95 p-4 shadow-lg backdrop-blur-xl lg:hidden">
          {navContent(false)}
        </div>
      )}

      {/* Desktop sticky sidebar */}
      <aside
        className={`hidden shrink-0 rounded-2xl border border-border/60 bg-card/90 p-4 shadow-sm backdrop-blur-xl transition-all duration-200 lg:sticky lg:top-20 lg:block lg:self-start ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        {navContent(collapsed)}
      </aside>
    </>
  );
}
