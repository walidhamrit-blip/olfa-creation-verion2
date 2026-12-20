import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Nav from './Nav';
import Footer from './Footer';
import GrainOverlay from './GrainOverlay';
import CartToast from './CartToast';
import DemoNotice from './DemoNotice';

export default function SiteLayout() {
  const location = useLocation();
  return (
    <div className="flex min-h-screen flex-col bg-ebony">
      <DemoNotice />
      <Nav />
      <main className="flex-1">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <Outlet />
        </motion.div>
      </main>
      <Footer />
      <CartToast />
      <GrainOverlay />
    </div>
  );
}
