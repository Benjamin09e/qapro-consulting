import type { Metadata } from 'next';
import type { JobDTO, PaginatedResponse } from '@qapro/shared';
import { Card } from '@qapro/ui';
import { API_URL } from '@/lib/api';
import { JobsExplorer } from '@/components/JobsExplorer';
import { SpontaneousProfileForm } from '@/components/SpontaneousProfileForm';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Emplois & Missions QA / Test',
  description:
    'Consultez nos missions QA et test logiciel (automatisation, fonctionnel, performance, sécurité) et postulez en ligne.',
};

async function getInitialJobs(): Promise<PaginatedResponse<JobDTO>> {
  try {
    const res = await fetch(`${API_URL}/jobs?limit=12`, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error('API error');
    return (await res.json()) as PaginatedResponse<JobDTO>;
  } catch {
    return { items: [], total: 0, page: 1, limit: 12, totalPages: 1 };
  }
}

export default async function EmploisPage() {
  const initialData = await getInitialJobs();

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Missions QA & Offres d’emploi
        </h1>
        <p className="mt-2 text-base text-muted-foreground">
          Filtrez par compétence, durée, localisation, télétravail ou TJM.
        </p>
      </div>

      <JobsExplorer initialData={initialData} />

      <section id="profil-spontane" className="mx-auto max-w-3xl">
        <Card className="p-6 sm:p-8">
          <h2 className="text-2xl font-bold">Déposer un profil spontané</h2>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">
            Aucune mission ne correspond exactement à votre recherche ? Rejoignez notre vivier de
            consultants QA/Test.
          </p>
          <SpontaneousProfileForm />
        </Card>
      </section>
    </div>
  );
}
