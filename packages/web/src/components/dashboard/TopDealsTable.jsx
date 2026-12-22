import { formatCurrency } from '../../lib/utils';

export default function TopDealsTable({ deals }) {
  if (!deals || deals.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-foreground mb-4">Top Open Deals</h3>
        <p className="text-xs text-muted">No open deals.</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-background p-5 shadow-sm">
      <h3 className="text-sm font-semibold text-foreground mb-4">Top Open Deals</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-background/50 border-b border-border">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted">
                Lead
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-muted">
                Stage
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold text-muted">
                Value
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {deals.map((deal) => (
              <tr key={deal.id} className="hover:bg-surface-subtle">
                <td className="px-4 py-3 text-sm text-foreground font-medium">
                  {deal.lead_name || deal.leadName || `Lead #${deal.id.slice(0, 8)}`}
                </td>
                <td className="px-4 py-3 text-sm text-muted">
                  {deal.stage.charAt(0).toUpperCase() + deal.stage.slice(1)}
                </td>
                <td className="px-4 py-3 text-sm text-foreground text-right">
                  {formatCurrency(deal.value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
