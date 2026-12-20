import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminGuard({
  permission,
  children,
}: {
  permission?: string;
  children: React.ReactNode;
}) {
  const { admin, loading, hasPermission } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="theme-keep flex min-h-screen flex-col items-center justify-center gap-4 bg-ebony">
        <span className="h-9 w-9 animate-spin rounded-full border border-brass/20 border-t-brass" />
        <p className="text-[0.625rem] uppercase tracking-[0.3em] text-ivory/40">Ouverture de la session</p>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/connexion" replace state={{ from: location.pathname }} />;
  }

  if (permission && !hasPermission(permission)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6">
        <div className="max-w-md border border-ebony/10 bg-white/85 p-8 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-cognac" />
          <h1 className="mt-4 font-display text-3xl text-ebony">Accès refusé</h1>
          <p className="mt-2 text-sm leading-relaxed text-ebony/55">
            Votre rôle ne permet pas d'accéder à cette section. Les permissions sont refusées par
            défaut et attribuées rôle par rôle.
          </p>
          <Link
            to="/admin"
            className="mt-6 inline-block bg-ebony px-5 py-2.5 text-[0.625rem] uppercase tracking-[0.2em] text-ivory"
          >
            Retour au tableau de bord
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
