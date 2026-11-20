import Link from 'next/link';
import { useRouter } from 'next/router';

export default function MetricsSubnav() {
  const { pathname } = useRouter();
  const onSubscriptions = pathname.startsWith('/admin/metrics/suscripciones');
  const onRestaurants = pathname.startsWith('/admin/metrics/comercios');

  return (
    <ul className="nav nav-pills mb-4">
      <li className="nav-item">
        <Link
          href="/admin/metrics"
          className={`nav-link ${!onSubscriptions && !onRestaurants ? 'active' : ''}`}
        >
          Resumen
        </Link>
      </li>
      <li className="nav-item">
        <Link
          href="/admin/metrics/comercios"
          className={`nav-link ${onRestaurants ? 'active' : ''}`}
        >
          Comercios
        </Link>
      </li>
      <li className="nav-item">
        <Link
          href="/admin/metrics/suscripciones"
          className={`nav-link ${onSubscriptions ? 'active' : ''}`}
        >
          Suscripciones
        </Link>
      </li>
    </ul>
  );
}
