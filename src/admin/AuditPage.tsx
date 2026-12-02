import { Card, CardHeader, DataTable, PageHeader, type Column } from '../components/ui';
import { api } from '../lib/api';
import { formatDate, formatTime } from '../lib/format';
import type { AuditEntry } from '../lib/types';
import { useApp } from '../state/AppContext';
import { useAsync } from '../hooks/useAsync';

export function AuditPage() {
  const { t, locale } = useApp();
  const { data, loading } = useAsync(() => api.listAudit(), []);

  const columns: Column<AuditEntry>[] = [
    { key: 'date', header: t('common.date'), render: (row) => <span className="with-icon">{formatDate(row.createdAt, locale)} · {formatTime(row.createdAt, locale)}</span> },
    { key: 'action', header: t('audit.action'), render: (row) => <strong dir="ltr" className="ltr">{row.action}</strong> },
    { key: 'entity', header: t('audit.entity'), render: (row) => <span dir="ltr" className="ltr">{row.entity}/{row.entityId}</span> },
    { key: 'user', header: t('common.user'), render: (row) => row.userId },
    { key: 'ip', header: 'IP', render: (row) => <span dir="ltr" className="ltr">{row.ip}</span> },
    { key: 'details', header: t('common.details'), render: (row) => <code className="audit-json">{row.details}</code> },
  ];

  return (
    <div className="admin-page">
      <PageHeader title={t('nav.audit')} subtitle={t('audit.subtitle')} />
      <Card>
        <CardHeader title={t('nav.audit')} />
        {loading && !data ? <div className="skeleton-lines" /> : (
          <DataTable columns={columns} rows={data ?? []} rowKey={(row) => row.id} empty={t('audit.empty')} />
        )}
      </Card>
    </div>
  );
}
