import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import RouteError from './components/layout/RouteError.jsx';

// Each page is loaded on demand, so the first visit downloads only what it needs.
const page = (loader) => ({
  lazy: async () => ({ Component: (await loader()).default }),
});

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    hydrateFallbackElement: <div className="min-h-dvh bg-ink" />,
    children: [
      { index: true, ...page(() => import('./pages/Home.jsx')) },
      { path: 'gallery', ...page(() => import('./pages/Gallery.jsx')) },
      { path: 'gallery/:id', ...page(() => import('./pages/GalleryDetail.jsx')) },
      { path: 'about', ...page(() => import('./pages/About.jsx')) },
      { path: 'services', ...page(() => import('./pages/Services.jsx')) },
      { path: 'book', ...page(() => import('./pages/Book.jsx')) },
      { path: 'book/confirmation/:reference', ...page(() => import('./pages/BookingConfirmation.jsx')) },
      { path: 'aftercare', ...page(() => import('./pages/Aftercare.jsx')) },
      { path: 'terms', ...page(() => import('./pages/Terms.jsx')) },
      { path: 'privacy', ...page(() => import('./pages/Privacy.jsx')) },
      { path: 'policy', ...page(() => import('./pages/Policy.jsx')) },
      { path: 'contact', ...page(() => import('./pages/Contact.jsx')) },
      { path: '*', ...page(() => import('./pages/NotFound.jsx')) },
    ],
  },
  { path: 'admin/login', ...page(() => import('./admin/Login.jsx')) },
  {
    path: 'admin',
    errorElement: <RouteError />,
    ...page(() => import('./admin/AdminLayout.jsx')),
    children: [
      { index: true, ...page(() => import('./admin/Dashboard.jsx')) },
      { path: 'bookings', ...page(() => import('./admin/Bookings.jsx')) },
      { path: 'chats', ...page(() => import('./admin/Chats.jsx')) },
      { path: 'gallery', ...page(() => import('./admin/GalleryManager.jsx')) },
      { path: 'services', ...page(() => import('./admin/ServicesManager.jsx')) },
      { path: 'schedule', ...page(() => import('./admin/Schedule.jsx')) },
      { path: 'reviews', ...page(() => import('./admin/Reviews.jsx')) },
    ],
  },
]);
