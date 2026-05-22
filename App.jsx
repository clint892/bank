import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ProtectedRoute from '@/components/ProtectedRoute';

// Public pages
import PublicLayout from './components/layout/PublicLayout';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import AccountTypes from './pages/AccountTypes';
import Contact from './pages/Contact';
import Register from './pages/Register';

// Compliance pages
import FAQ from './pages/FAQ';
import Press from './pages/Press';
import Careers from './pages/Careers';
import AMLPolicy from './pages/compliance/AMLPolicy';
import KYCPolicy from './pages/compliance/KYCPolicy';
import PrivacyPolicy from './pages/compliance/PrivacyPolicy';
import Terms from './pages/compliance/Terms';

// Client Dashboard
import DashboardLayout from './components/dashboard/DashboardLayout';
import Overview from './pages/dashboard/Overview';
import Transfer from './pages/dashboard/Transfer';
import Transactions from './pages/dashboard/Transactions';
import Messages from './pages/dashboard/Messages';
import Documents from './pages/dashboard/Documents';
import DashboardSettings from './pages/dashboard/DashboardSettings';

// Admin Panel
import AdminLayout from './components/admin/AdminLayout';
import Applications from './pages/admin/Applications';
import AdminDocuments from './pages/admin/AdminDocuments';
import AdminMessages from './pages/admin/AdminMessages';
import AdminTransactions from './pages/admin/AdminTransactions.jsx';
import AdminEscrow from './pages/admin/AdminEscrow';
import AdminSKR from './pages/admin/AdminSKR';
import AdminBankReferences from './pages/admin/AdminBankReferences';
import RelationshipManagers from './pages/admin/RelationshipManagers';
import ClientAccounts from './pages/admin/ClientAccounts';
import RMDashboard from './pages/admin/RMDashboard';
import AdminCryptoWithdrawals from './pages/admin/AdminCryptoWithdrawals';

// New Dashboard Features
import AssetManagement from './pages/dashboard/AssetManagement';
import Escrow from './pages/dashboard/Escrow';
import SKR from './pages/dashboard/SKR';
import BankReference from './pages/dashboard/BankReference';
import CurrencyExchange from './pages/dashboard/CurrencyExchange';
import StandingOrders from './pages/dashboard/StandingOrders';
import FixedDeposits from './pages/dashboard/FixedDeposits';
import AccountStatement from './pages/dashboard/AccountStatement';
import MT103 from './pages/dashboard/MT103';
import AdminFixedDeposits from './pages/admin/AdminFixedDeposits';
import AdminStandingOrders from './pages/admin/AdminStandingOrders';
import AdminTaxDeclarations from './pages/admin/AdminTaxDeclarations';
import AdminSanctionsScreening from './pages/admin/AdminSanctionsScreening';
import AdminEDD from './pages/admin/AdminEDD';
import AdminPowerOfAttorney from './pages/admin/AdminPowerOfAttorney';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm text-muted-foreground">Loading...</span>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    }
    // For auth_required: don't redirect here — let protected routes handle it individually
  }

  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/account-types" element={<AccountTypes />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/press" element={<Press />} />
        <Route path="/careers" element={<Careers />} />
        <Route path="/aml-policy" element={<AMLPolicy />} />
        <Route path="/kyc-policy" element={<KYCPolicy />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />
      </Route>

      {/* Registration */}
      <Route path="/register" element={<ProtectedRoute><Register /></ProtectedRoute>} />

      {/* Client Dashboard */}
      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Overview />} />
        <Route path="/dashboard/transfer" element={<Transfer />} />
        <Route path="/dashboard/transactions" element={<Transactions />} />
        <Route path="/dashboard/assets" element={<AssetManagement />} />
        <Route path="/dashboard/exchange" element={<CurrencyExchange />} />
        <Route path="/dashboard/escrow" element={<Escrow />} />
        <Route path="/dashboard/skr" element={<SKR />} />
        <Route path="/dashboard/bank-reference" element={<BankReference />} />
        <Route path="/dashboard/standing-orders" element={<StandingOrders />} />
        <Route path="/dashboard/fixed-deposits" element={<FixedDeposits />} />
        <Route path="/dashboard/statement" element={<AccountStatement />} />
        <Route path="/dashboard/mt103" element={<MT103 />} />
        <Route path="/dashboard/messages" element={<Messages />} />
        <Route path="/dashboard/documents" element={<Documents />} />
        <Route path="/dashboard/settings" element={<DashboardSettings />} />
      </Route>

      {/* Admin Panel */}
      <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route path="/admin" element={<Applications />} />
        <Route path="/admin/documents" element={<AdminDocuments />} />
        <Route path="/admin/messages" element={<AdminMessages />} />
        <Route path="/admin/transactions" element={<AdminTransactions />} />
        <Route path="/admin/crypto-withdrawals" element={<AdminCryptoWithdrawals />} />
        <Route path="/admin/escrow" element={<AdminEscrow />} />
        <Route path="/admin/skr" element={<AdminSKR />} />
        <Route path="/admin/bank-references" element={<AdminBankReferences />} />
        <Route path="/admin/relationship-managers" element={<RelationshipManagers />} />
        <Route path="/admin/accounts" element={<ClientAccounts />} />
        <Route path="/admin/rm-dashboard" element={<RMDashboard />} />
        <Route path="/admin/fixed-deposits" element={<AdminFixedDeposits />} />
        <Route path="/admin/standing-orders" element={<AdminStandingOrders />} />
        <Route path="/admin/tax-declarations" element={<AdminTaxDeclarations />} />
        <Route path="/admin/sanctions-screening" element={<AdminSanctionsScreening />} />
        <Route path="/admin/edd" element={<AdminEDD />} />
        <Route path="/admin/poa" element={<AdminPowerOfAttorney />} />
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App