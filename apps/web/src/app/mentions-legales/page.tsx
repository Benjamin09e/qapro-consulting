import { COMPANY } from '@qapro/shared';

export default function MentionsLegalesPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold">Mentions légales</h1>
      <p className="text-sm text-muted-foreground">
        Éditeur du site : <strong>{COMPANY.name}</strong> — Contact : {COMPANY.email}.
      </p>
      <p className="text-sm text-muted-foreground">
        Hébergement : Vercel (frontend) & infrastructure cloud sécurisée (API & base MongoDB).
      </p>
    </div>
  );
}
