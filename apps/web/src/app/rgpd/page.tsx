import { COMPANY, RETENTION_MONTHS } from '@qapro/shared';

export default function RgpdPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold">Politique de confidentialité (RGPD)</h1>
      <p className="text-sm text-muted-foreground">
        {COMPANY.name} traite vos données personnelles uniquement pour la gestion des candidatures,
        des demandes de renfort et des relevés Qualiopi V10.
      </p>
      <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
        <li>CV et candidatures : conservés {RETENTION_MONTHS.cv} mois maximum.</li>
        <li>Demandes entreprises et audits Qualiopi : conservés {RETENTION_MONTHS.leads} mois.</li>
        <li>Messages de contact : conservés {RETENTION_MONTHS.messages} mois.</li>
      </ul>
      <p className="text-sm text-muted-foreground">
        Vous disposez d’un droit d’accès, de rectification et de suppression immédiate de votre CV
        en écrivant à <strong>{COMPANY.email}</strong>.
      </p>
    </div>
  );
}
