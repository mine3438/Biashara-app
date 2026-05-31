function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <section className="rounded-lg border bg-white p-6">
      <h1 className="text-lg font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{description}</p>
    </section>
  )
}

export const DashboardPage = () => <EmptyState title="Dashboard" description="Muhtasari utaonekana hapa baada ya data kupakiwa." />
export const DebtsPage = () => <EmptyState title="Debts" description="Deni za wateja na wadai zitaonekana hapa." />
export const ReportsPage = () => <EmptyState title="Reports" description="Ripoti za mwezi zitapatikana baada ya data kuhesabiwa." />
export const SmsImportPage = () => <EmptyState title="SMS Import" description="Bandika au leta SMS za mobile money hapa." />
export const SettingsPage = () => <EmptyState title="Settings" description="Mipangilio ya akaunti na biashara." />
