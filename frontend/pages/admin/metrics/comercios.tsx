import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AdminLayout from '../../../components/AdminLayout';
import MetricsSubnav from '../../../components/admin/MetricsSubnav';
import api from '../../../lib/axios';

type AccessTotals = {
  restaurants: number;
  viewsTotal: number;
  views7d: number;
  views30d: number;
  qrScans: number;
};

type AccessRow = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  tenantName: string;
  tenantPlan: string | null;
  ownerEmail: string | null;
  viewsTotal: number;
  views7d: number;
  views30d: number;
  qrScans: number;
  lastViewedAt: string | null;
};

const numberFormat = new Intl.NumberFormat('es-ES');

function formatCount(value: number) {
  return numberFormat.format(value || 0);
}

function formatWhen(iso: string | null) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
}

function planLabel(plan: string | null) {
  switch ((plan || '').toLowerCase()) {
    case 'premium':
      return 'Premium';
    case 'pro':
      return 'Pro';
    case 'pro_team':
      return 'Pro Team';
    case 'starter':
    case 'basic':
      return 'Starter';
    case 'free':
      return 'Gratis';
    default:
      return plan || '';
  }
}

export default function MetricsRestaurants() {
  const router = useRouter();
  const [user, setUser] = useState<{ role?: string } | null>(null);
  const [ready, setReady] = useState(true);
  const [totals, setTotals] = useState<AccessTotals>({
    restaurants: 0,
    viewsTotal: 0,
    views7d: 0,
    views30d: 0,
    qrScans: 0,
  });
  const [items, setItems] = useState<AccessRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const limit = 50;

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    const raw = localStorage.getItem('user');
    if (!token || !raw) {
      router.push('/login');
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      setUser(parsed);
      if (parsed.role !== 'SUPER_ADMIN') router.replace('/admin');
    } catch {
      router.push('/login');
    }
  }, [router]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/metrics/restaurants', {
        params: { page, limit, q: search.trim() || undefined },
      });
      const data = res.data ?? {};
      setReady(data.ready !== false);
      setTotals(data.totals ?? {
        restaurants: 0,
        viewsTotal: 0,
        views7d: 0,
        views30d: 0,
        qrScans: 0,
      });
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (e: any) {
      const msg = e?.response?.data?.message;
      setError(Array.isArray(msg) ? msg.join(' ') : msg || 'No se pudieron cargar los accesos.');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    if (user?.role !== 'SUPER_ADMIN') return;
    void load();
  }, [user, load]);

  const pages = Math.max(1, Math.ceil((totals.restaurants || 0) / limit));

  if (!user || user.role !== 'SUPER_ADMIN') {
    return (
      <AdminLayout>
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h1 className="admin-title mb-1">Comercios</h1>
          <p className="text-muted mb-0">
            Accesos a la carta pública. Cada dispositivo cuenta una vez por apertura; cambiar el idioma no suma otro.
          </p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => void load()}>
          Actualizar
        </button>
      </div>
      <MetricsSubnav />

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {ready === false && !error && (
        <div className="alert alert-warning py-2">
          El registro de accesos todavía no está activo en la base de datos.
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="admin-stat-card">
            <p className="admin-stat-title">Accesos</p>
            <h2 className="admin-stat-value">{formatCount(totals.viewsTotal)}</h2>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="admin-stat-card">
            <p className="admin-stat-title">Últimos 7 días</p>
            <h2 className="admin-stat-value">{formatCount(totals.views7d)}</h2>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="admin-stat-card">
            <p className="admin-stat-title">Últimos 30 días</p>
            <h2 className="admin-stat-value">{formatCount(totals.views30d)}</h2>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="admin-stat-card">
            <p className="admin-stat-title">Escaneos QR</p>
            <h2 className="admin-stat-value">{formatCount(totals.qrScans)}</h2>
          </div>
        </div>
      </div>

      <div className="admin-card">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <h5 className="admin-card-title mb-0">Accesos por comercio</h5>
          <form
            className="d-flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setPage(1);
              setSearch(q.trim());
            }}
          >
            <input
              className="form-control form-control-sm"
              value={q}
              onChange={(event) => setQ(event.target.value)}
              placeholder="Nombre, slug o email"
              aria-label="Buscar comercio"
              style={{ minWidth: 220 }}
            />
            <button className="btn btn-outline-secondary btn-sm" type="submit">
              Buscar
            </button>
          </form>
        </div>

        {loading ? (
          <div className="text-center py-4">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
          </div>
        ) : ready && items.length === 0 ? (
          <p className="text-muted mb-0">
            {search.trim()
              ? 'Ningún comercio coincide con la búsqueda.'
              : 'No hay comercios para mostrar.'}
          </p>
        ) : ready ? (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  <th>Comercio</th>
                  <th className="text-end">Accesos</th>
                  <th className="text-end">7 días</th>
                  <th className="text-end">30 días</th>
                  <th className="text-end">QR</th>
                  <th>Último acceso</th>
                </tr>
              </thead>
              <tbody>
                {items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div className="fw-semibold">
                        {row.name}
                        {!row.isActive && <span className="badge bg-secondary ms-2">Inactivo</span>}
                      </div>
                      <div className="text-muted small">
                        /r/{row.slug}
                        {row.ownerEmail ? ` · ${row.ownerEmail}` : ''}
                        {row.tenantPlan ? ` · ${planLabel(row.tenantPlan)}` : ''}
                      </div>
                    </td>
                    <td className="text-end fw-semibold" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatCount(row.viewsTotal)}
                    </td>
                    <td className="text-end" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatCount(row.views7d)}
                    </td>
                    <td className="text-end" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatCount(row.views30d)}
                    </td>
                    <td className="text-end" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatCount(row.qrScans)}
                    </td>
                    <td className="text-muted">{formatWhen(row.lastViewedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {totals.restaurants > limit && (
          <div className="d-flex justify-content-between align-items-center mt-3">
            <span className="text-muted small">
              {formatCount(totals.restaurants)} comercios
            </span>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Anterior
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                disabled={page >= pages}
                onClick={() => setPage((current) => current + 1)}
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
