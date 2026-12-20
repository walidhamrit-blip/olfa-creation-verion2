import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Boxes,
  ExternalLink,
  Image as ImageIcon,
  Info,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  ScrollText,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { ToastProvider } from './ui';

type NavItem = {
  to: string;
  label: string;
  icon: typeof Package;
  permission: string;
  end?: boolean;
};

const sections: { title: string; items: NavItem[] }[] = [
  {
    title: 'Boutique',
    items: [
      { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, permission: 'dashboard', end: true },
      { to: '/admin/produits', label: 'Produits', icon: Package, permission: 'products' },
      { to: '/admin/catalogue', label: 'Catégories & collections', icon: Layers, permission: 'categories' },
    ],
  },
  {
    title: 'Ventes',
    items: [
      { to: '/admin/commandes', label: 'Commandes', icon: ShoppingBag, permission: 'orders' },
      { to: '/admin/clients', label: 'Clients', icon: Users, permission: 'customers' },
      { to: '/admin/stock', label: 'Stocks', icon: Boxes, permission: 'inventory' },
      { to: '/admin/messages', label: 'Messages', icon: Mail, permission: 'messages' },
    ],
  },
  {
    title: 'Système',
    items: [
      { to: '/admin/medias', label: 'Médias', icon: ImageIcon, permission: 'media' },
      { to: '/admin/parametres', label: 'Paramètres', icon: Settings, permission: 'settings' },
      { to: '/admin/utilisateurs', label: 'Utilisateurs', icon: ShieldCheck, permission: 'users' },
      { to: '/admin/audit', label: "Journal d'audit", icon: ScrollText, permission: 'audit' },
      { to: '/admin/projet', label: 'État du projet', icon: Info, permission: 'project' },
    ],
  },
];

export default function AdminLayout() {
  const { admin, logout, hasPermission } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const visibleSections = sections
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => hasPermission(item.permission)),
    }))
    .filter((section) => section.items.length > 0);

  async function handleLogout() {
    await logout();
    navigate('/connexion');
  }

  const initials = (admin?.full_name || admin?.email || 'A')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <ToastProvider>
      <div className="theme-keep min-h-screen bg-[#f4efe6] text-ebony lg:flex">
        {/* Mobile overlay */}
        {open && (
          <button
            type="button"
            aria-label="Fermer le menu"
            className="fixed inset-0 z-40 bg-ebony/50 lg:hidden"
            onClick={() => setOpen(false)}
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-ebony text-ivory transition-transform duration-300 lg:translate-x-0 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
            <Link to="/" className="block">
              <span className="block font-display text-2xl tracking-[0.2em]">OLFA</span>
              <span className="mt-0.5 block text-[0.5rem] uppercase tracking-[0.6em] text-brass">
                CREATION · ADMIN
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-ivory/50 hover:text-ivory lg:hidden"
              aria-label="Fermer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Administration">
            {visibleSections.map((section) => (
              <div key={section.title} className="mb-5">
                <p className="mb-2 px-3 text-[0.5625rem] uppercase tracking-[0.26em] text-ivory/30">
                  {section.title}
                </p>
                <ul className="space-y-0.5">
                  {section.items.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${
                            isActive
                              ? 'bg-white/[0.07] text-brass'
                              : 'text-ivory/65 hover:bg-white/[0.04] hover:text-ivory'
                          }`
                        }
                      >
                        <item.icon className="h-4 w-4" strokeWidth={1.5} />
                        {item.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="border-t border-white/10 px-5 py-4">
            <p className="text-[0.625rem] leading-relaxed text-ivory/35">
              Boutique en démonstration. Les produits, prix et stocks affichés sont des données de test.
            </p>
          </div>
        </aside>

        <div className="flex min-h-screen w-full flex-col lg:pl-72">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-ebony/10 bg-[#f4efe6]/90 px-4 backdrop-blur sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="flex h-10 w-10 items-center justify-center border border-ebony/15 text-ebony lg:hidden"
                aria-label="Ouvrir le menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <p className="hidden text-[0.625rem] uppercase tracking-[0.24em] text-ebony/40 sm:block">
                Administration · Olfa Creation
              </p>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/"
                className="hidden items-center gap-2 px-3 py-2 text-[0.625rem] uppercase tracking-[0.18em] text-ebony/50 transition-colors hover:text-ebony sm:inline-flex"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Voir la boutique
              </Link>
              <div className="flex items-center gap-2 border-l border-ebony/10 pl-2 sm:pl-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ebony font-display text-sm text-brass">
                  {initials}
                </span>
                <div className="hidden text-right sm:block">
                  <p className="text-xs font-medium text-ebony">{admin?.full_name}</p>
                  <p className="text-[0.5625rem] uppercase tracking-[0.16em] text-ebony/45">
                    {admin?.role_label}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="flex h-9 w-9 items-center justify-center border border-ebony/15 text-ebony/60 transition-colors hover:border-rose-300 hover:text-rose-700"
                aria-label="Se déconnecter"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </header>

          <main className="flex-1 px-4 py-8 sm:px-8 lg:px-10">
            <Outlet />
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
