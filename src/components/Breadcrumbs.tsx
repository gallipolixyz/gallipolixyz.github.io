import { Link, useLocation } from 'react-router-dom';
import { detailBreadcrumbs } from '../data/pages';

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const crumbs = detailBreadcrumbs(pathname);
  if (!crumbs.length) return null;

  return (
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-sky-200">
      <ol className="flex flex-wrap gap-2">
        {crumbs.map(({ title, path }, index) => (
          <li key={path} className="flex gap-2">
            {index > 0 && <span aria-hidden="true">/</span>}
            {index === crumbs.length - 1
              ? <span aria-current="page">{title}</span>
              : <Link className="underline" to={path}>{title}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
