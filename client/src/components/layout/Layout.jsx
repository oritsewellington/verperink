import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';
import ChatWidget from '../chat/ChatWidget.jsx';

function MobileBookBar() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/book')) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-ink via-ink/90 to-transparent px-4 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-8 md:hidden">
      <Link
        to="/book"
        className="pointer-events-auto flex h-13 w-[calc(100%-5.25rem)] items-center justify-center rounded-full bg-crimson text-base font-medium tracking-wide text-white shadow-[0_10px_30px_-8px_rgb(193_39_45/0.7)] active:scale-[0.98]"
      >
        Book a session
      </Link>
    </div>
  );
}

function TopProgress() {
  const { state } = useNavigation();
  if (state === 'idle') return null;
  return <div className="fixed inset-x-0 top-0 z-[90] h-0.5 animate-pulse bg-crimson" />;
}

export default function Layout() {
  return (
    <>
      <TopProgress />
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-gold px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="min-h-[70dvh]">
        <Outlet />
      </main>
      <Footer />
      <MobileBookBar />
      <ChatWidget />
      <ScrollRestoration />
    </>
  );
}
