import { useState } from 'react';
import { leadsApi } from '../../api/leads';

export default function LeadCsvExport({ params }) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await leadsApi.exportCsv(params);
      const blob = res.data;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = res.headers['content-disposition']?.includes('filename=')
        ? res.headers['content-disposition']
            .split('filename=')[1]
            .replace(/"/g, '')
        : 'leads.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      window.alert(err.message || 'CSV export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      disabled={exporting}
      className="flex items-center gap-1.5 px-3 py-1.5 text-sm rounded border border-border bg-background hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none"
    >
      {exporting ? 'Exporting…' : 'Export CSV'}
    </button>
  );
}
