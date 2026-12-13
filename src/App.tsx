import { Route, Routes, Link } from 'react-router-dom';
import { SiteLayout } from './components/site/SiteChrome';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Portfolio from './pages/Portfolio';
import PortfolioDetail from './pages/PortfolioDetail';
import Pricing from './pages/Pricing';
import Contact from './pages/Contact';
import Catalog from './pages/Catalog';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import NewProject from './pages/NewProject';
import Studio from './pages/Studio';
import StudioReport from './pages/StudioReport';
import SharedProject from './pages/SharedProject';
import DashboardLayout from './pages/dashboard/DashboardLayout';
import DashboardOverview from './pages/dashboard/Overview';
import DashboardProjects from './pages/dashboard/Projects';
import DashboardProjectDetail from './pages/dashboard/ProjectDetail';
import DashboardFavorites from './pages/dashboard/Favorites';
import DashboardConsultations from './pages/dashboard/Consultations';
import DashboardOrders from './pages/dashboard/Orders';
import DashboardProfile from './pages/dashboard/Profile';
import AdminLayout from './pages/admin/AdminLayout';
import AdminOverview from './pages/admin/Overview';
import AdminCustomers from './pages/admin/Customers';
import AdminProjects from './pages/admin/AdminProjects';
import AdminProducts from './pages/admin/AdminProducts';
import AdminContent from './pages/admin/AdminContent';
import AdminLeads from './pages/admin/AdminLeads';
import AdminOrders from './pages/admin/AdminOrders';
import AdminSettings from './pages/admin/AdminSettings';
import { ButtonLink } from './components/ui/primitives';

function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center gap-5 text-center">
      <p className="eyebrow">404</p>
      <h1 className="display text-4xl">This page has no plan.</h1>
      <p className="max-w-sm text-[13px] text-stone">
        The route you asked for does not exist. Start again from the studio entrance.
      </p>
      <div className="flex gap-2">
        <ButtonLink to="/">Home</ButtonLink>
        <ButtonLink to="/new-project" variant="ghost">
          Start designing
        </ButtonLink>
      </div>
      <Link to="/catalog" className="text-[11px] uppercase tracking-[0.14em] text-stone hover:text-charcoal">
        Browse the catalogue
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="services" element={<Services />} />
        <Route path="services/:slug" element={<ServiceDetail />} />
        <Route path="portfolio" element={<Portfolio />} />
        <Route path="portfolio/:slug" element={<PortfolioDetail />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="contact" element={<Contact />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="catalog/:id" element={<ProductDetail />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/new-project" element={<NewProject />} />
      <Route path="/studio/:id" element={<Studio />} />
      <Route path="/studio/:id/report" element={<StudioReport />} />
      <Route path="/share/:token" element={<SharedProject />} />

      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index element={<DashboardOverview />} />
        <Route path="projects" element={<DashboardProjects />} />
        <Route path="projects/:id" element={<DashboardProjectDetail />} />
        <Route path="favorites" element={<DashboardFavorites />} />
        <Route path="consultations" element={<DashboardConsultations />} />
        <Route path="orders" element={<DashboardOrders />} />
        <Route path="profile" element={<DashboardProfile />} />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminOverview />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="projects" element={<AdminProjects />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="content" element={<AdminContent />} />
        <Route path="leads" element={<AdminLeads />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>
    </Routes>
  );
}
