import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import SiteLayout from './components/site/SiteLayout';
import AdminLayout from './components/admin/AdminLayout';
import AdminGuard from './components/admin/AdminGuard';
import { StoreProvider } from './contexts/StoreContext';
import { CartProvider } from './contexts/CartContext';
import { AuthProvider } from './contexts/AuthContext';
import { LangProvider } from './contexts/LangContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import Checkout from './pages/Checkout';
import Atelier from './pages/Atelier';
import Contact from './pages/Contact';
import Legal from './pages/Legal';
import NotFound from './pages/NotFound';
import AdminLogin from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminProductEdit from './pages/admin/ProductEdit';
import AdminCatalogue from './pages/admin/Catalogue';
import AdminOrders from './pages/admin/Orders';
import AdminCustomers from './pages/admin/Customers';
import AdminInventory from './pages/admin/Inventory';
import AdminMedia from './pages/admin/Media';
import AdminMessages from './pages/admin/Messages';
import AdminSettings from './pages/admin/Settings';
import AdminUsers from './pages/admin/Users';
import AdminAudit from './pages/admin/Audit';
import AdminProject from './pages/admin/Project';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <LangProvider>
      <ThemeProvider>
      <StoreProvider>
        <CartProvider>
          <AuthProvider>
            <Routes>
              <Route element={<SiteLayout />}>
                <Route index element={<Home />} />
                <Route path="boutique" element={<Shop />} />
                <Route path="produit/:slug" element={<ProductPage />} />
                <Route path="panier" element={<CartPage />} />
                <Route path="commande" element={<Checkout />} />
                <Route path="atelier" element={<Atelier />} />
                <Route path="contact" element={<Contact />} />
                <Route path="mentions-legales" element={<Legal />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              <Route path="/connexion" element={<AdminLogin />} />

              <Route
                path="/admin"
                element={
                  <AdminGuard>
                    <AdminLayout />
                  </AdminGuard>
                }
              >
                <Route
                  index
                  element={
                    <AdminGuard permission="dashboard">
                      <Dashboard />
                    </AdminGuard>
                  }
                />
                <Route
                  path="produits"
                  element={
                    <AdminGuard permission="products">
                      <AdminProducts />
                    </AdminGuard>
                  }
                />
                <Route
                  path="produits/:id"
                  element={
                    <AdminGuard permission="products">
                      <AdminProductEdit />
                    </AdminGuard>
                  }
                />
                <Route
                  path="catalogue"
                  element={
                    <AdminGuard permission="categories">
                      <AdminCatalogue />
                    </AdminGuard>
                  }
                />
                <Route
                  path="commandes"
                  element={
                    <AdminGuard permission="orders">
                      <AdminOrders />
                    </AdminGuard>
                  }
                />
                <Route
                  path="clients"
                  element={
                    <AdminGuard permission="customers">
                      <AdminCustomers />
                    </AdminGuard>
                  }
                />
                <Route
                  path="stock"
                  element={
                    <AdminGuard permission="inventory">
                      <AdminInventory />
                    </AdminGuard>
                  }
                />
                <Route
                  path="medias"
                  element={
                    <AdminGuard permission="media">
                      <AdminMedia />
                    </AdminGuard>
                  }
                />
                <Route
                  path="messages"
                  element={
                    <AdminGuard permission="messages">
                      <AdminMessages />
                    </AdminGuard>
                  }
                />
                <Route
                  path="parametres"
                  element={
                    <AdminGuard permission="settings">
                      <AdminSettings />
                    </AdminGuard>
                  }
                />
                <Route
                  path="utilisateurs"
                  element={
                    <AdminGuard permission="users">
                      <AdminUsers />
                    </AdminGuard>
                  }
                />
                <Route
                  path="audit"
                  element={
                    <AdminGuard permission="audit">
                      <AdminAudit />
                    </AdminGuard>
                  }
                />
                <Route
                  path="projet"
                  element={
                    <AdminGuard permission="project">
                      <AdminProject />
                    </AdminGuard>
                  }
                />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AuthProvider>
        </CartProvider>
      </StoreProvider>
      </ThemeProvider>
      </LangProvider>
    </BrowserRouter>
  );
}
