'use client';

import * as React from 'react';
import { toast } from 'sonner';
import type {
  ApplicationDTO,
  ContactMessageDTO,
  JobDTO,
  SiteAuditDTO,
  StaffingRequestDTO,
} from '@qapro/shared';
import { Badge, Card } from '@qapro/ui';
import { API_URL, apiFetch } from '@/lib/api';

interface DashboardData {
  kpis: {
    jobsPublished: number;
    applicationsNew: number;
    staffingNew: number;
    messagesNew: number;
    auditsPending: number;
  };
  auditsUrgent: SiteAuditDTO[];
  recentAudits: SiteAuditDTO[];
}

export default function AdminPage() {
  const [token, setToken] = React.useState<string | null>(null);
  const [email, setEmail] = React.useState('admin@qapro-consulting.fr');
  const [password, setPassword] = React.useState('');
  const [tab, setTab] = React.useState<'dashboard' | 'jobs' | 'applications' | 'audits' | 'leads' | 'messages'>('dashboard');

  const [dashboard, setDashboard] = React.useState<DashboardData | null>(null);
  const [jobs, setJobs] = React.useState<JobDTO[]>([]);
  const [applications, setApplications] = React.useState<ApplicationDTO[]>([]);
  const [audits, setAudits] = React.useState<SiteAuditDTO[]>([]);
  const [leads, setLeads] = React.useState<StaffingRequestDTO[]>([]);
  const [messages, setMessages] = React.useState<ContactMessageDTO[]>([]);

  React.useEffect(() => {
    const saved = localStorage.getItem('qapro_admin_token');
    if (saved) setToken(saved);
  }, []);

  const loadAll = React.useCallback(async (authToken: string) => {
    try {
      const [dash, j, apps, aud, ld, msg] = await Promise.all([
        apiFetch<DashboardData>('/admin/dashboard', { token: authToken }),
        apiFetch<JobDTO[]>('/admin/jobs', { token: authToken }),
        apiFetch<ApplicationDTO[]>('/admin/applications', { token: authToken }),
        apiFetch<SiteAuditDTO[]>('/admin/site-audits', { token: authToken }),
        apiFetch<StaffingRequestDTO[]>('/admin/staffing-requests', { token: authToken }),
        apiFetch<ContactMessageDTO[]>('/admin/messages', { token: authToken }),
      ]);
      setDashboard(dash);
      setJobs(j);
      setApplications(apps);
      setAudits(aud);
      setLeads(ld);
      setMessages(msg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Session expirée');
      localStorage.removeItem('qapro_admin_token');
      setToken(null);
    }
  }, []);

  React.useEffect(() => {
    if (token) loadAll(token);
  }, [token, loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ token: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem('qapro_admin_token', res.token);
      setToken(res.token);
      toast.success('Connexion réussie');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Identifiants invalides');
    }
  };

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <Card className="p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Back-office Admin</h1>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">
            Connectez-vous pour gérer les offres, candidatures et relevés Qualiopi 48 h.
          </p>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">E-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Se connecter
            </button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold">Back-office QA Pro Consulting</h1>
        <div className="flex items-center gap-2">
          <a
            href={`${API_URL}/admin/export/applications`}
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
          >
            Export CSV Candidatures
          </a>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('qapro_admin_token');
              setToken(null);
            }}
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-500/10"
          >
            Déconnexion
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['dashboard', 'Tableau de bord'],
            ['audits', `Relevés 48h (${audits.length})`],
            ['jobs', `Offres (${jobs.length})`],
            ['applications', `Candidatures (${applications.length})`],
            ['leads', `Renforts (${leads.length})`],
            ['messages', `Messages (${messages.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
              tab === id ? 'bg-primary text-primary-foreground' : 'border border-border hover:bg-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'dashboard' && dashboard && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Offres publiées</p>
              <p className="mt-1 text-2xl font-bold">{dashboard.kpis.jobsPublished}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Nouvelles candidatures</p>
              <p className="mt-1 text-2xl font-bold">{dashboard.kpis.applicationsNew}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Demandes renfort</p>
              <p className="mt-1 text-2xl font-bold">{dashboard.kpis.staffingNew}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Relevés 48h en attente</p>
              <p className="mt-1 text-2xl font-bold text-amber-600">{dashboard.kpis.auditsPending}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-muted-foreground">Messages non lus</p>
              <p className="mt-1 text-2xl font-bold">{dashboard.kpis.messagesNew}</p>
            </Card>
          </div>

          {dashboard.auditsUrgent.length > 0 && (
            <Card className="border-rose-500/40 bg-rose-500/5 p-5">
              <h2 className="text-sm font-bold text-rose-700 dark:text-rose-300">
                Alerte échéance 48 h ({dashboard.auditsUrgent.length})
              </h2>
              <ul className="mt-2 space-y-1 text-xs">
                {dashboard.auditsUrgent.map((a) => (
                  <li key={a._id}>
                    <strong>{a.organizationName}</strong> ({a.websiteUrl}) — Échéance :{' '}
                    {new Date(a.dueAt).toLocaleString('fr-FR')}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {tab === 'audits' && (
        <div className="space-y-3">
          {audits.map((a) => (
            <Card key={a._id} className="flex flex-wrap items-center justify-between gap-4 p-4 text-sm">
              <div>
                <p className="font-bold">{a.organizationName}</p>
                <p className="text-xs text-muted-foreground">
                  {a.websiteUrl} • {a.email} • Échéance : {new Date(a.dueAt).toLocaleString('fr-FR')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={a.status === 'delivered' ? 'success' : 'warning'}>{a.status}</Badge>
                {a.status !== 'delivered' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/admin/site-audits/${a._id}`, {
                        method: 'PATCH',
                        token,
                        body: JSON.stringify({
                          status: 'delivered',
                          reportSummary: 'Relevé Qualiopi V10 effectué et envoyé.',
                          sendReport: true,
                        }),
                      });
                      toast.success('Relevé marqué livré et envoyé');
                      loadAll(token);
                    }}
                    className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                  >
                    Marquer livré & envoyer
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'jobs' && (
        <div className="space-y-3">
          {jobs.map((j) => (
            <Card key={j._id} className="flex items-center justify-between p-4 text-sm">
              <div>
                <p className="font-bold">{j.title}</p>
                <p className="text-xs text-muted-foreground">
                  {j.location} • {j.tjmMin}–{j.tjmMax} €/j
                </p>
              </div>
              <Badge>{j.status}</Badge>
            </Card>
          ))}
        </div>
      )}

      {tab === 'applications' && (
        <div className="space-y-3">
          {applications.map((app) => (
            <Card key={app._id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <div>
                <p className="font-bold">{app.fullName}</p>
                <p className="text-xs text-muted-foreground">
                  {app.email} • CV : {app.cvOriginalName}
                </p>
              </div>
              <Badge>{app.status}</Badge>
            </Card>
          ))}
        </div>
      )}

      {tab === 'leads' && (
        <div className="space-y-3">
          {leads.map((l) => (
            <Card key={l._id} className="flex items-center justify-between p-4 text-sm">
              <div>
                <p className="font-bold">{l.companyName} ({l.contactName})</p>
                <p className="text-xs text-muted-foreground">{l.email} • {l.roleNeeded}</p>
              </div>
              <Badge>{l.status}</Badge>
            </Card>
          ))}
        </div>
      )}

      {tab === 'messages' && (
        <div className="space-y-3">
          {messages.map((m) => (
            <Card key={m._id} className="flex items-center justify-between p-4 text-sm">
              <div>
                <p className="font-bold">{m.subject}</p>
                <p className="text-xs text-muted-foreground">{m.fullName} ({m.email})</p>
              </div>
              <Badge>{m.status}</Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
