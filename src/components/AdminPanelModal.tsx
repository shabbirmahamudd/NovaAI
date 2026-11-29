import {
  AlertCircle,
  Check,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { PRODUCT_INFO } from '../data/watchData';

type RegistrationStatus = 'pending' | 'confirmed' | 'contacted';
type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';
type PaymentStatus =
  | 'pending_cod'
  | 'verification_submitted'
  | 'awaiting_payment'
  | 'paid'
  | 'refunded';

interface AdminRegistration {
  submissionId: string;
  submittedAt: string;
  updatedAt: string;
  status: RegistrationStatus;
  fullName: string;
  email: string;
  phone: string;
  departmentTrack: string;
  dailyStruggle: string;
  preferredMode: string;
  purpose: string;
  webhookSynced: boolean;
}

interface AdminOrder {
  orderId: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  product: string;
  model: string;
  strapEdition: string;
  preferredMode: string;
  quantity: number;
  currency: 'BDT' | 'USD';
  unitPrice: number;
  shippingFee: number;
  giftWrap: boolean;
  totalAmount: number;
  deliveryZone: string;
  division: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  trxId: string;
  senderNumber: string;
  courierName: string;
  trackingCode: string;
  adminNote: string;
  customerName: string;
  phone: string;
  altPhone: string;
  email: string;
  city: string;
  shippingAddress: string;
  notes: string;
}

interface AdminRegistrationsPayload {
  ok: boolean;
  adminUser: string;
  registrations: AdminRegistration[];
  stats: {
    total: number;
    byMode: Record<string, number>;
    byStatus: Record<RegistrationStatus, number>;
  };
  integrations: {
    geminiConfigured: boolean;
    n8nConfigured: boolean;
    googleSheetsConfigured: boolean;
  };
}

interface AdminOrdersPayload {
  ok: boolean;
  orders: AdminOrder[];
  stats: {
    total: number;
    totalUnits: number;
    totalBdt: number;
    totalUsd: number;
    paidBdt: number;
    paidUsd: number;
    byStatus: Record<OrderStatus, number>;
    byPaymentStatus: Record<PaymentStatus, number>;
  };
}

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending_cod: 'Pending COD',
  verification_submitted: 'TrxID Review',
  awaiting_payment: 'Awaiting Pay',
  paid: 'Paid',
  refunded: 'Refunded',
};

export function AdminPanelModal({ isOpen, onClose }: AdminPanelModalProps) {
  // Session token stored strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<string | null>(null);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'orders' | 'registrations'>('orders');
  const [regDashboard, setRegDashboard] = useState<AdminRegistrationsPayload | null>(null);
  const [ordersDashboard, setOrdersDashboard] = useState<AdminOrdersPayload | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [modeFilter, setModeFilter] = useState('All');
  const [regStatusFilter, setRegStatusFilter] = useState<'All' | RegistrationStatus>('All');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | OrderStatus>('All');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<'All' | PaymentStatus>('All');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('All');

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [editingDispatchId, setEditingDispatchId] = useState<string | null>(null);
  const [courierDraft, setCourierDraft] = useState('');
  const [trackingDraft, setTrackingDraft] = useState('');
  const [adminNoteDraft, setAdminNoteDraft] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchDashboard = useCallback(async (authToken: string) => {
    setDataLoading(true);
    setDataError(null);
    try {
      const [regRes, ordRes] = await Promise.all([
        fetch('/api/admin/registrations', {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
        fetch('/api/admin/orders', {
          headers: { Authorization: `Bearer ${authToken}` },
        }),
      ]);

      if (regRes.status === 401 || ordRes.status === 401) {
        setToken(null);
        setAdminUser(null);
        setRegDashboard(null);
        setOrdersDashboard(null);
        setLoginError('Your admin session expired. Please sign in again.');
        return;
      }

      const regData = await regRes.json();
      const ordData = await ordRes.json();

      if (!regRes.ok || !regData?.ok) {
        setDataError(regData?.error || 'Unable to load registration records.');
        return;
      }
      if (!ordRes.ok || !ordData?.ok) {
        setDataError(ordData?.error || 'Unable to load customer orders.');
        return;
      }

      setRegDashboard(regData as AdminRegistrationsPayload);
      setOrdersDashboard(ordData as AdminOrdersPayload);
    } catch {
      setDataError('Network error reaching the admin server.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && token) {
      void fetchDashboard(token);
    }
  }, [isOpen, token, fetchDashboard]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      });

      const ct = response.headers.get('content-type') || '';
      if (response.status === 404 || response.status === 405 || ct.includes('text/html')) {
        setLoginError(
          'Admin Console authentication requires the live Node.js server (static GitHub Pages hosts frontend only).'
        );
        return;
      }

      const data = await response.json();

      if (!response.ok || !data?.ok || !data?.token) {
        setLoginError(data?.error || 'Authentication failed.');
        return;
      }

      setToken(String(data.token));
      setAdminUser(String(data.username));
      setUsername('');
      setPassword('');
    } catch {
      setLoginError('Connection error while signing in.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignOut = () => {
    setToken(null);
    setAdminUser(null);
    setRegDashboard(null);
    setOrdersDashboard(null);
    setConfirmDeleteId(null);
    setEditingDispatchId(null);
    setLoginError(null);
  };

  const patchOrder = async (
    orderId: string,
    payload: {
      status?: OrderStatus;
      paymentStatus?: PaymentStatus;
      courierName?: string;
      trackingCode?: string;
      adminNote?: string;
    }
  ) => {
    if (!token) return;
    setBusyId(orderId);
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        setEditingDispatchId(null);
        await fetchDashboard(token);
      } else {
        const data = await response.json().catch(() => null);
        setDataError(data?.error || 'Could not update order.');
      }
    } catch {
      setDataError('Network error updating order.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!token) return;
    setBusyId(orderId);
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setConfirmDeleteId(null);
        await fetchDashboard(token);
      } else {
        const data = await response.json().catch(() => null);
        setDataError(data?.error || 'Could not delete order.');
      }
    } catch {
      setDataError('Network error deleting order.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRegStatusChange = async (
    submissionId: string,
    nextStatus: RegistrationStatus
  ) => {
    if (!token) return;
    setBusyId(submissionId);
    try {
      const response = await fetch(
        `/api/admin/registrations/${encodeURIComponent(submissionId)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );
      if (response.ok) {
        await fetchDashboard(token);
      } else {
        const data = await response.json().catch(() => null);
        setDataError(data?.error || 'Could not update registration status.');
      }
    } catch {
      setDataError('Network error updating registration status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteRegistration = async (submissionId: string) => {
    if (!token) return;
    setBusyId(submissionId);
    try {
      const response = await fetch(
        `/api/admin/registrations/${encodeURIComponent(submissionId)}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (response.ok) {
        setConfirmDeleteId(null);
        await fetchDashboard(token);
      } else {
        const data = await response.json().catch(() => null);
        setDataError(data?.error || 'Could not delete registration.');
      }
    } catch {
      setDataError('Network error deleting registration.');
    } finally {
      setBusyId(null);
    }
  };

  const openDispatchEditor = (order: AdminOrder) => {
    if (editingDispatchId === order.orderId) {
      setEditingDispatchId(null);
      return;
    }
    setEditingDispatchId(order.orderId);
    setCourierDraft(order.courierName || '');
    setTrackingDraft(order.trackingCode || '');
    setAdminNoteDraft(order.adminNote || '');
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredOrders = (ordersDashboard?.orders ?? []).filter((o) => {
    const matchesStatus = orderStatusFilter === 'All' || o.status === orderStatusFilter;
    const matchesPayStatus =
      paymentStatusFilter === 'All' || o.paymentStatus === paymentStatusFilter;
    const matchesPayMethod =
      paymentMethodFilter === 'All' || o.paymentMethod === paymentMethodFilter;
    const matchesQuery =
      !q ||
      o.orderId.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q) ||
      o.email.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q) ||
      (o.trxId && o.trxId.toLowerCase().includes(q));
    return matchesStatus && matchesPayStatus && matchesPayMethod && matchesQuery;
  });

  const filteredRegistrations = (regDashboard?.registrations ?? []).filter((item) => {
    const matchesMode = modeFilter === 'All' || item.preferredMode === modeFilter;
    const matchesStatus = regStatusFilter === 'All' || item.status === regStatusFilter;
    const matchesQuery =
      !q ||
      item.fullName.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.phone.toLowerCase().includes(q) ||
      item.departmentTrack.toLowerCase().includes(q) ||
      item.submissionId.toLowerCase().includes(q);
    return matchesMode && matchesStatus && matchesQuery;
  });

  const handleExportCsv = () => {
    const escapeCsv = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    if (activeTab === 'orders') {
      const list = ordersDashboard?.orders ?? [];
      if (!list.length) return;
      const headers = [
        'orderId',
        'createdAt',
        'status',
        'paymentMethod',
        'paymentStatus',
        'trxId',
        'senderNumber',
        'courierName',
        'trackingCode',
        'customerName',
        'phone',
        'altPhone',
        'email',
        'division',
        'city',
        'shippingAddress',
        'strapEdition',
        'preferredMode',
        'giftWrap',
        'quantity',
        'currency',
        'totalAmount',
      ] as const;
      const rows = list.map((row) => headers.map((h) => escapeCsv(row[h])).join(','));
      const csv = `${headers.join(',')}\n${rows.join('\n')}\n`;
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'novawatch-nw01-orders-full.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return;
    }

    const list = regDashboard?.registrations ?? [];
    if (!list.length) return;
    const headers = [
      'submissionId',
      'submittedAt',
      'status',
      'fullName',
      'email',
      'phone',
      'departmentTrack',
      'dailyStruggle',
      'preferredMode',
      'purpose',
    ] as const;
    const rows = list.map((row) => headers.map((h) => escapeCsv(row[h])).join(','));
    const csv = `${headers.join(',')}\n${rows.join('\n')}\n`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'novawatch-nw01-registrations.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const activeFulfillmentCount =
    (ordersDashboard?.stats.byStatus.confirmed ?? 0) +
    (ordersDashboard?.stats.byStatus.processing ?? 0) +
    (ordersDashboard?.stats.byStatus.shipped ?? 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="NovaWatch Admin Panel"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-[#121D34] via-[#0B1222] to-[#060912] shadow-2xl shadow-blue-950/50 ${
              token ? 'max-w-6xl' : 'max-w-md'
            }`}
          >
            {/* Top Luminous Hairline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#38BDF8] via-[#3B82F6] to-[#6366F1]"
            />

            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563EB]/20 text-[#93C5FD]">
                  {token ? (
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                    {PRODUCT_INFO.productName} Admin Console
                  </h2>
                  <p className="text-[11px] text-[#9EB0C7]">
                    {token && adminUser
                      ? `Signed in as ${adminUser} · Payment & Dispatch Management`
                      : `${PRODUCT_INFO.model} Order & Payment Management`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {token && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0D1526] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Admin Panel"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9EB0C7] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {!token ? (
              /* Login View */
              <form onSubmit={handleLogin} className="space-y-4 p-6">
                <p className="text-xs leading-relaxed text-[#B2C0D4]">
                  Sign in to verify bKash/Nagad/Rocket TrxIDs, update courier dispatch tracking,
                  manage customer orders, and view registrations.
                </p>

                {loginError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                      aria-hidden="true"
                    />
                    <span>{loginError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-username"
                    className="block text-xs font-medium text-[#CBD5E1]"
                  >
                    Admin Username
                  </label>
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter admin username"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#090F1C] px-3.5 py-2.5 text-sm text-white placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-medium text-[#CBD5E1]"
                  >
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full rounded-lg border border-white/15 bg-[#090F1C] py-2.5 pr-10 pl-3.5 text-sm text-white placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#9EB0C7] hover:text-white cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
                >
                  {loginLoading ? 'Verifying...' : 'Sign In to Admin Panel'}
                </button>
              </form>
            ) : (
              /* Authenticated Dashboard View */
              <div className="flex flex-1 flex-col overflow-y-auto p-6 space-y-5">
                {dataError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200"
                  >
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                      aria-hidden="true"
                    />
                    <span>{dataError}</span>
                  </div>
                )}

                {/* Pipeline Metrics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-xl border border-white/10 bg-[#0D1628] p-4">
                    <p className="text-[11px] font-medium text-[#93C5FD]">Orders &amp; Units</p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                      {ordersDashboard?.stats.total ?? 0}
                    </p>
                    <p className="mt-1 text-[11px] text-[#8494AA]">
                      {ordersDashboard?.stats.totalUnits ?? 0} watches · Pending:{' '}
                      {ordersDashboard?.stats.byStatus.pending ?? 0}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0D1628] p-4">
                    <p className="text-[11px] font-medium text-[#93C5FD]">Verified Paid</p>
                    <p className="mt-1 font-mono text-lg font-semibold text-emerald-300 tabular-nums">
                      ৳{(ordersDashboard?.stats.paidBdt ?? 0).toLocaleString('en-US')}
                    </p>
                    <p className="mt-1 text-[11px] text-[#8494AA]">
                      Total Volume: ৳
                      {(ordersDashboard?.stats.totalBdt ?? 0).toLocaleString('en-US')} / $
                      {(ordersDashboard?.stats.totalUsd ?? 0).toLocaleString('en-US')}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0D1628] p-4">
                    <p className="text-[11px] font-medium text-[#93C5FD]">Dispatch &amp; TrxID</p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                      {activeFulfillmentCount}
                    </p>
                    <p className="mt-1 text-[11px] text-[#8494AA]">
                      TrxID Review:{' '}
                      {ordersDashboard?.stats.byPaymentStatus?.verification_submitted ?? 0} ·
                      Delivered: {ordersDashboard?.stats.byStatus.delivered ?? 0}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0D1628] p-4">
                    <p className="text-[11px] font-medium text-[#93C5FD]">Early-Bird &amp; AI</p>
                    <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                      {regDashboard?.stats.total ?? 0}
                    </p>
                    <p className="mt-1 text-[11px] text-[#8494AA]">
                      Gemini AI:{' '}
                      {regDashboard?.integrations.geminiConfigured ? 'Live' : 'Unset'} ·
                      Confirmed: {regDashboard?.stats.byStatus.confirmed ?? 0}
                    </p>
                  </div>
                </div>

                {/* Section Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <div className="inline-flex rounded-lg border border-white/10 bg-[#080E1B] p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('orders');
                        setConfirmDeleteId(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        activeTab === 'orders'
                          ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white'
                          : 'text-[#9EB0C7] hover:text-white'
                      }`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Orders ({ordersDashboard?.stats.total ?? 0})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('registrations');
                        setConfirmDeleteId(null);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        activeTab === 'registrations'
                          ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white'
                          : 'text-[#9EB0C7] hover:text-white'
                      }`}
                    >
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Registrations ({regDashboard?.stats.total ?? 0})</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => token && void fetchDashboard(token)}
                      disabled={dataLoading}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#0E172A] px-3 text-xs font-medium text-[#E2E8F0] transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${dataLoading ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      <span>Refresh</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-3.5 text-xs font-semibold text-white transition-all hover:brightness-110 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative min-w-[220px] flex-1">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#7C8BA1]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={
                        activeTab === 'orders'
                          ? 'Search Order ID, TrxID, customer, phone, city...'
                          : 'Search name, email, phone, ID...'
                      }
                      aria-label="Search admin records"
                      className="h-9 w-full rounded-lg border border-white/10 bg-[#090F1C] pr-3 pl-9 text-xs text-white placeholder:text-[#7C8BA1] focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>

                  {activeTab === 'orders' ? (
                    <>
                      <select
                        value={orderStatusFilter}
                        onChange={(e) =>
                          setOrderStatusFilter(e.target.value as 'All' | OrderStatus)
                        }
                        aria-label="Filter by order status"
                        className="h-9 rounded-lg border border-white/10 bg-[#090F1C] px-3 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                      >
                        <option value="All">All Order Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>

                      <select
                        value={paymentMethodFilter}
                        onChange={(e) => setPaymentMethodFilter(e.target.value)}
                        aria-label="Filter by payment method"
                        className="h-9 rounded-lg border border-white/10 bg-[#090F1C] px-3 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                      >
                        <option value="All">All Payment Methods</option>
                        <option value="cod">Cash on Delivery</option>
                        <option value="bkash">bKash</option>
                        <option value="nagad">Nagad</option>
                        <option value="rocket">Rocket</option>
                        <option value="card">Card / Bank</option>
                      </select>

                      <select
                        value={paymentStatusFilter}
                        onChange={(e) =>
                          setPaymentStatusFilter(e.target.value as 'All' | PaymentStatus)
                        }
                        aria-label="Filter by payment status"
                        className="h-9 rounded-lg border border-white/10 bg-[#090F1C] px-3 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                      >
                        <option value="All">All Payment Statuses</option>
                        <option value="verification_submitted">TrxID Review</option>
                        <option value="pending_cod">Pending COD</option>
                        <option value="awaiting_payment">Awaiting Pay</option>
                        <option value="paid">Paid</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </>
                  ) : (
                    <>
                      <select
                        value={modeFilter}
                        onChange={(e) => setModeFilter(e.target.value)}
                        aria-label="Filter by AI mode"
                        className="h-9 rounded-lg border border-white/10 bg-[#090F1C] px-3 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                      >
                        <option value="All">All Modes</option>
                        <option value="Study Mode">Study Mode</option>
                        <option value="Office Meeting Mode">Office Meeting Mode</option>
                        <option value="Desi Mom Mode">Desi Mom Mode</option>
                      </select>

                      <select
                        value={regStatusFilter}
                        onChange={(e) =>
                          setRegStatusFilter(e.target.value as 'All' | RegistrationStatus)
                        }
                        aria-label="Filter registrations by status"
                        className="h-9 rounded-lg border border-white/10 bg-[#090F1C] px-3 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                      >
                        <option value="All">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="contacted">Contacted</option>
                      </select>
                    </>
                  )}
                </div>

                {/* Records Table */}
                <div className="overflow-hidden rounded-xl border border-white/10 bg-[#080D18]">
                  {activeTab === 'orders' ? (
                    filteredOrders.length === 0 ? (
                      <div className="px-6 py-12 text-center">
                        <CheckCircle2
                          className="mx-auto h-7 w-7 text-[#60A5FA]/60"
                          aria-hidden="true"
                        />
                        <p className="mt-3 text-sm font-medium text-[#E2E8F0]">
                          {ordersDashboard?.orders.length
                            ? 'No orders match your current filters.'
                            : 'No customer orders placed yet.'}
                        </p>
                        <p className="mt-1 text-xs text-[#8494AA]">
                          Orders from Checkout appear here with live payment &amp; courier
                          controls.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-white/[0.07]">
                        {filteredOrders.map((order) => (
                          <div key={order.orderId} className="p-4 space-y-3 hover:bg-white/[0.015]">
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                              <div className="min-w-0 flex-1 space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-display text-sm font-semibold text-white">
                                    {order.customerName}
                                  </span>
                                  <span className="font-mono text-[11px] text-[#93C5FD]">
                                    {order.orderId}
                                  </span>
                                  <span className="font-mono text-xs font-semibold text-emerald-300">
                                    {order.currency === 'USD' ? '$' : '৳'}
                                    {order.totalAmount.toLocaleString('en-US')} ({order.quantity}×)
                                  </span>
                                  <span className="text-[11px] text-[#8494AA]">
                                    · {new Date(order.createdAt).toLocaleString()}
                                  </span>
                                </div>

                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#B2C0D4]">
                                  <span className="font-mono">
                                    {order.phone}
                                    {order.altPhone ? ` / ${order.altPhone}` : ''}
                                  </span>
                                  <span>{order.email}</span>
                                  <span>{order.strapEdition}</span>
                                  <span className="text-[#93C5FD]">{order.preferredMode}</span>
                                  {order.giftWrap && (
                                    <span className="text-emerald-300">Gift Wrap</span>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[11px] uppercase text-white">
                                    {order.paymentMethod}
                                  </span>
                                  <span
                                    className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                                      order.paymentStatus === 'paid'
                                        ? 'bg-emerald-500/20 text-emerald-300'
                                        : order.paymentStatus === 'verification_submitted'
                                          ? 'bg-amber-500/20 text-amber-200'
                                          : 'bg-white/5 text-[#CBD5E1]'
                                    }`}
                                  >
                                    {PAYMENT_STATUS_LABELS[order.paymentStatus] ??
                                      order.paymentStatus}
                                  </span>
                                  {order.trxId && (
                                    <span className="font-mono text-[11px] text-[#93C5FD]">
                                      TrxID: {order.trxId}
                                      {order.senderNumber ? ` (${order.senderNumber})` : ''}
                                    </span>
                                  )}
                                  {order.courierName && (
                                    <span className="text-[11px] text-[#CBD5E1]">
                                      · {order.courierName}
                                      {order.trackingCode ? ` (${order.trackingCode})` : ''}
                                    </span>
                                  )}
                                </div>

                                <p className="text-xs leading-relaxed text-[#94A3B8]">
                                  {order.division}, {order.city} — {order.shippingAddress}
                                  {order.notes ? ` · Note: ${order.notes}` : ''}
                                </p>
                              </div>

                              {/* Controls */}
                              <div className="flex shrink-0 flex-wrap items-center gap-2">
                                {order.paymentStatus !== 'paid' && (
                                  <button
                                    type="button"
                                    disabled={busyId === order.orderId}
                                    onClick={() =>
                                      void patchOrder(order.orderId, { paymentStatus: 'paid' })
                                    }
                                    className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600/85 px-2.5 text-[11px] font-semibold text-white hover:bg-emerald-500 cursor-pointer"
                                  >
                                    <Check className="h-3 w-3" aria-hidden="true" />
                                    <span>Mark Paid</span>
                                  </button>
                                )}

                                <select
                                  value={order.paymentStatus}
                                  disabled={busyId === order.orderId}
                                  onChange={(e) =>
                                    void patchOrder(order.orderId, {
                                      paymentStatus: e.target.value as PaymentStatus,
                                    })
                                  }
                                  aria-label={`Payment status for ${order.orderId}`}
                                  className="h-8 rounded-lg border border-white/15 bg-[#0F182B] px-2 text-[11px] font-medium text-white focus:border-[#3B82F6] focus:outline-none"
                                >
                                  <option value="pending_cod">Pending COD</option>
                                  <option value="verification_submitted">TrxID Review</option>
                                  <option value="awaiting_payment">Awaiting Pay</option>
                                  <option value="paid">Paid</option>
                                  <option value="refunded">Refunded</option>
                                </select>

                                <select
                                  value={order.status}
                                  disabled={busyId === order.orderId}
                                  onChange={(e) =>
                                    void patchOrder(order.orderId, {
                                      status: e.target.value as OrderStatus,
                                    })
                                  }
                                  aria-label={`Order status for ${order.orderId}`}
                                  className="h-8 rounded-lg border border-white/15 bg-[#0F182B] px-2.5 text-xs font-medium text-white focus:border-[#3B82F6] focus:outline-none"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="confirmed">Confirmed</option>
                                  <option value="processing">Processing</option>
                                  <option value="shipped">Shipped</option>
                                  <option value="delivered">Delivered</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>

                                <button
                                  type="button"
                                  onClick={() => openDispatchEditor(order)}
                                  title="Courier & tracking details"
                                  className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-medium transition-colors cursor-pointer ${
                                    editingDispatchId === order.orderId
                                      ? 'border-[#3B82F6] bg-[#2563EB]/20 text-white'
                                      : 'border-white/15 bg-[#0F182B] text-[#CBD5E1] hover:text-white'
                                  }`}
                                >
                                  <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Courier</span>
                                </button>

                                {confirmDeleteId === order.orderId ? (
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={busyId === order.orderId}
                                      onClick={() => void handleDeleteOrder(order.orderId)}
                                      className="h-8 rounded-lg bg-red-600 px-2.5 text-[11px] font-semibold text-white hover:bg-red-500 cursor-pointer"
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="h-8 rounded-lg border border-white/15 px-2.5 text-[11px] text-[#CBD5E1] hover:text-white cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(order.orderId)}
                                    aria-label={`Delete ${order.orderId}`}
                                    title="Delete order"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#0F182B] text-[#94A3B8] transition-colors hover:border-red-500/40 hover:text-red-400 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Inline Courier & Dispatch Editor */}
                            {editingDispatchId === order.orderId && (
                              <div className="rounded-xl border border-[#3B82F6]/30 bg-[#0D162B] p-3.5">
                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                                  <input
                                    type="text"
                                    value={courierDraft}
                                    onChange={(e) => setCourierDraft(e.target.value)}
                                    placeholder="Courier (e.g., Steadfast, Pathao, RedX)"
                                    className="h-8 rounded-lg border border-white/15 bg-[#070C17] px-3 text-xs text-white placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={trackingDraft}
                                    onChange={(e) => setTrackingDraft(e.target.value)}
                                    placeholder="Parcel Tracking Code"
                                    className="h-8 rounded-lg border border-white/15 bg-[#070C17] px-3 font-mono text-xs text-white placeholder:font-sans placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                                  />
                                  <input
                                    type="text"
                                    value={adminNoteDraft}
                                    onChange={(e) => setAdminNoteDraft(e.target.value)}
                                    placeholder="Dispatch note visible to customer"
                                    className="h-8 rounded-lg border border-white/15 bg-[#070C17] px-3 text-xs text-white placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                                  />
                                </div>
                                <div className="mt-2.5 flex justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingDispatchId(null)}
                                    className="h-7 rounded-lg border border-white/15 px-3 text-[11px] text-[#CBD5E1] hover:text-white cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busyId === order.orderId}
                                    onClick={() =>
                                      void patchOrder(order.orderId, {
                                        courierName: courierDraft.trim(),
                                        trackingCode: trackingDraft.trim(),
                                        adminNote: adminNoteDraft.trim(),
                                      })
                                    }
                                    className="h-7 rounded-lg bg-[#2563EB] px-3 text-[11px] font-semibold text-white hover:bg-[#1D4ED8] cursor-pointer"
                                  >
                                    Save Dispatch Info
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )
                  ) : filteredRegistrations.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                      <CheckCircle2
                        className="mx-auto h-7 w-7 text-[#60A5FA]/60"
                        aria-hidden="true"
                      />
                      <p className="mt-3 text-sm font-medium text-[#E2E8F0]">
                        {regDashboard?.registrations.length
                          ? 'No inquiries match your current filters.'
                          : 'No early-bird registrations submitted yet.'}
                      </p>
                      <p className="mt-1 text-xs text-[#8494AA]">
                        New submissions from the Early-Bird Registration form appear here
                        automatically.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/[0.07]">
                      {filteredRegistrations.map((reg) => (
                        <div
                          key={reg.submissionId}
                          className="flex flex-col gap-3 p-4 transition-colors hover:bg-white/[0.02] lg:flex-row lg:items-center lg:justify-between"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-sm font-semibold text-white">
                                {reg.fullName}
                              </span>
                              <span className="font-mono text-[11px] text-[#93C5FD]">
                                {reg.submissionId}
                              </span>
                              <span className="text-[11px] text-[#8494AA]">
                                · {new Date(reg.submittedAt).toLocaleString()}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#B2C0D4]">
                              <span>{reg.email}</span>
                              <span className="font-mono">{reg.phone}</span>
                              <span>{reg.departmentTrack}</span>
                              <span className="text-[#93C5FD]">{reg.preferredMode}</span>
                            </div>

                            <p className="text-xs leading-relaxed text-[#94A3B8]">
                              Struggle: {reg.dailyStruggle} — Purpose: {reg.purpose}
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <select
                              value={reg.status}
                              disabled={busyId === reg.submissionId}
                              onChange={(e) =>
                                void handleRegStatusChange(
                                  reg.submissionId,
                                  e.target.value as RegistrationStatus
                                )
                              }
                              aria-label={`Status for ${reg.fullName}`}
                              className="h-8 rounded-lg border border-white/15 bg-[#0F182B] px-2.5 text-xs font-medium text-white focus:border-[#3B82F6] focus:outline-none"
                            >
                              <option value="pending">Pending</option>
                              <option value="confirmed">Confirmed</option>
                              <option value="contacted">Contacted</option>
                            </select>

                            {confirmDeleteId === reg.submissionId ? (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  disabled={busyId === reg.submissionId}
                                  onClick={() => void handleDeleteRegistration(reg.submissionId)}
                                  className="h-8 rounded-lg bg-red-600 px-2.5 text-[11px] font-semibold text-white hover:bg-red-500 cursor-pointer"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="h-8 rounded-lg border border-white/15 px-2.5 text-[11px] text-[#CBD5E1] hover:text-white cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(reg.submissionId)}
                                aria-label={`Delete ${reg.fullName}`}
                                title="Delete record"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#0F182B] text-[#94A3B8] transition-colors hover:border-red-500/40 hover:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
