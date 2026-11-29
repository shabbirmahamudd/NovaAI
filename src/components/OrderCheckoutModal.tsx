import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Gift,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';
import { PRODUCT_INFO, WATCH_IMAGES } from '../data/watchData';

type Currency = 'BDT' | 'USD';
type DeliveryZone = 'dhaka_metro' | 'dhaka_suburb' | 'outside_dhaka' | 'international';
type PaymentMethod = 'cod' | 'bkash' | 'nagad' | 'rocket' | 'card';
type PaymentStatus =
  | 'pending_cod'
  | 'verification_submitted'
  | 'awaiting_payment'
  | 'paid'
  | 'refunded';
type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

type CheckoutStep = 1 | 2 | 3 | 4 | 5;

interface WalletConfig {
  accountNumber: string;
  accountType: string;
  isConfigured: boolean;
}

interface PaymentConfigMap {
  bkash: WalletConfig;
  nagad: WalletConfig;
  rocket: WalletConfig;
}

interface OrderTimelineEntry {
  status: OrderStatus;
  label: string;
  timestamp: string;
}

interface OrderRecord {
  orderId: string;
  createdAt: string;
  updatedAt: string;
  status: OrderStatus;
  product: string;
  model: string;
  strapEdition: string;
  preferredMode: string;
  quantity: number;
  currency: Currency;
  unitPrice: number;
  shippingFee: number;
  giftWrap: boolean;
  totalAmount: number;
  deliveryZone: DeliveryZone;
  division: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  trxId: string;
  senderNumber?: string;
  courierName?: string;
  trackingCode?: string;
  adminNote?: string;
  customerName: string;
  phone?: string;
  altPhone?: string;
  email?: string;
  city: string;
  shippingAddress?: string;
  timeline?: OrderTimelineEntry[];
}

interface OrderCheckoutModalProps {
  isOpen: boolean;
  initialTab?: 'order' | 'track';
  defaultMode?: string;
  onClose: () => void;
}

const DIVISIONS = [
  'Dhaka',
  'Chattogram',
  'Sylhet',
  'Rajshahi',
  'Khulna',
  'Rangpur',
  'Barishal',
  'Mymensingh',
  'International',
] as const;

const DELIVERY_OPTIONS: Array<{
  id: DeliveryZone;
  label: string;
  eta: string;
  feeBdt: number;
  feeUsd: number;
}> = [
  { id: 'dhaka_metro', label: 'Dhaka Metro', eta: '24h Express', feeBdt: 60, feeUsd: 2 },
  { id: 'dhaka_suburb', label: 'Dhaka Suburbs', eta: '1–2 Days', feeBdt: 100, feeUsd: 3 },
  {
    id: 'outside_dhaka',
    label: 'Outside Dhaka (BD)',
    eta: '2–4 Days',
    feeBdt: 130,
    feeUsd: 4,
  },
  {
    id: 'international',
    label: 'International Courier',
    eta: '5–8 Days',
    feeBdt: 2100,
    feeUsd: 18,
  },
];

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  label: string;
  sublabel: string;
  badge: string;
  accent: string;
  headerGradient: string;
  isMfs?: boolean;
}> = [
  {
    id: 'cod',
    label: 'Cash on Delivery',
    sublabel: 'Pay cash at your doorstep when courier arrives',
    badge: 'Zero Advance',
    accent: 'text-emerald-300',
    headerGradient: 'from-emerald-600/30 to-emerald-900/20',
  },
  {
    id: 'bkash',
    label: 'bKash',
    sublabel: 'Instant bKash Payment with TrxID verification',
    badge: 'Popular',
    accent: 'text-pink-300',
    headerGradient: 'from-pink-600/35 to-rose-900/25',
    isMfs: true,
  },
  {
    id: 'nagad',
    label: 'Nagad',
    sublabel: 'Pay via Nagad Mobile Wallet + TrxID',
    badge: 'Fast Wallet',
    accent: 'text-orange-300',
    headerGradient: 'from-orange-600/35 to-red-900/25',
    isMfs: true,
  },
  {
    id: 'rocket',
    label: 'Rocket',
    sublabel: 'DBBL Rocket Mobile Banking + TrxID',
    badge: 'DBBL',
    accent: 'text-purple-300',
    headerGradient: 'from-purple-600/35 to-indigo-900/25',
    isMfs: true,
  },
  {
    id: 'card',
    label: 'Card / Bank Invoice',
    sublabel: 'Visa, Mastercard, Amex or Bank Transfer invoice',
    badge: 'Invoice Link',
    accent: 'text-[#93C5FD]',
    headerGradient: 'from-blue-600/35 to-indigo-900/25',
  },
];

const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  pending_cod: 'Due on Delivery (COD)',
  verification_submitted: 'TrxID Under Verification',
  awaiting_payment: 'Awaiting Payment',
  paid: 'Paid & Verified',
  refunded: 'Refunded',
};

const STRAP_OPTIONS = ['Graphite Ribbed Strap', 'Midnight Cobalt Strap'] as const;

const STEP_LABELS = [
  { step: 1, label: '1. Cart' },
  { step: 2, label: '2. Shipping' },
  { step: 3, label: '3. Payment' },
  { step: 4, label: '4. Pay & Verify' },
  { step: 5, label: '5. Receipt' },
] as const;

function formatMoney(amount: number, currency: Currency): string {
  return currency === 'USD'
    ? `$${amount.toLocaleString('en-US')}`
    : `৳${amount.toLocaleString('en-US')}`;
}

const STATIC_ORDERS_KEY = 'novawatch_static_orders';

function isStaticHostResponse(response: Response): boolean {
  const ct = response.headers.get('content-type') || '';
  return response.status === 404 || response.status === 405 || ct.includes('text/html');
}

function readStaticOrders(): OrderRecord[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STATIC_ORDERS_KEY) || '[]');
    return Array.isArray(parsed) ? (parsed as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

function writeStaticOrders(orders: OrderRecord[]) {
  try {
    window.localStorage.setItem(STATIC_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // Ignore quota errors
  }
}

function matchesStaticOwner(order: OrderRecord, rawContact: string): boolean {
  const c = rawContact.trim().toLowerCase();
  if (!c) return false;
  const norm = (v: string) => v.replace(/[\s\-().+]/g, '');
  const cPhone = norm(c);
  if (order.email && order.email.toLowerCase() === c) return true;
  if (cPhone.length >= 6 && order.phone && norm(order.phone).endsWith(cPhone.slice(-8))) return true;
  if (cPhone.length >= 6 && order.altPhone && norm(order.altPhone).endsWith(cPhone.slice(-8))) return true;
  return false;
}

export function OrderCheckoutModal({
  isOpen,
  initialTab = 'order',
  defaultMode = 'Study Mode',
  onClose,
}: OrderCheckoutModalProps) {
  const [activeTab, setActiveTab] = useState<'order' | 'track'>(initialTab);
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>(1);

  // Merchant wallet config from server
  const [wallets, setWallets] = useState<PaymentConfigMap>({
    bkash: { accountNumber: '01700-000001', accountType: 'Preview Merchant', isConfigured: false },
    nagad: { accountNumber: '01700-000002', accountType: 'Preview Merchant', isConfigured: false },
    rocket: { accountNumber: '01700-0000039', accountType: 'Preview Merchant', isConfigured: false },
  });

  // Step 1: Watch Cart config
  const [currency, setCurrency] = useState<Currency>('BDT');
  const [quantity, setQuantity] = useState(1);
  const [strapEdition, setStrapEdition] = useState<string>(STRAP_OPTIONS[0]);
  const [preferredMode, setPreferredMode] = useState<string>(defaultMode);
  const [giftWrap, setGiftWrap] = useState(false);

  // Step 2: Shipping Address
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [email, setEmail] = useState('');
  const [division, setDivision] = useState<string>('Dhaka');
  const [city, setCity] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('dhaka_metro');
  const [notes, setNotes] = useState('');

  // Step 3: Payment Method + Terms
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [agreedTerms, setAgreedTerms] = useState(true);

  // Step 4: Active Order awaiting wallet verification
  const [pendingOrder, setPendingOrder] = useState<OrderRecord | null>(null);
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);

  // Step 5: Completed Receipt
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Track order state
  const [trackOrderId, setTrackOrderId] = useState('');
  const [trackContact, setTrackContact] = useState('');
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);
  const [trackedOrder, setTrackedOrder] = useState<OrderRecord | null>(null);
  const [proofSender, setProofSender] = useState('');
  const [proofTrxId, setProofTrxId] = useState('');
  const [proofLoading, setProofLoading] = useState(false);
  const [proofFeedback, setProofFeedback] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      void fetch('/api/orders/payment-config')
        .then(async (r) => {
          if (!r.ok || (r.headers.get('content-type') || '').includes('text/html')) return null;
          return r.json();
        })
        .then((data) => {
          if (data?.ok && data?.wallets) {
            setWallets(data.wallets as PaymentConfigMap);
          }
        })
        .catch(() => {
          // Keep default config
        });
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (defaultMode) setPreferredMode(defaultMode);
  }, [defaultMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const unitPrice = currency === 'USD' ? 149 : 17500;
  const selectedDelivery =
    DELIVERY_OPTIONS.find((d) => d.id === deliveryZone) ?? DELIVERY_OPTIONS[0];
  const shippingFee =
    currency === 'USD' ? selectedDelivery.feeUsd : selectedDelivery.feeBdt;
  const subtotal = unitPrice * quantity;
  const totalAmount = subtotal + shippingFee;

  const selectedPayment =
    PAYMENT_OPTIONS.find((p) => p.id === paymentMethod) ?? PAYMENT_OPTIONS[0];

  const handleDivisionChange = (nextDivision: string) => {
    setDivision(nextDivision);
    if (nextDivision === 'International') {
      setDeliveryZone('international');
      setCurrency('USD');
    } else if (nextDivision === 'Dhaka') {
      if (deliveryZone === 'outside_dhaka' || deliveryZone === 'international') {
        setDeliveryZone('dhaka_metro');
      }
    } else {
      setDeliveryZone('outside_dhaka');
    }
  };

  const clearFieldError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const validateShippingStep = () => {
    const next: Record<string, string> = {};
    if (customerName.trim().length < 2) {
      next.customerName = 'Please enter your full name (min 2 characters).';
    }
    const digits = phone.replace(/[\s\-().]/g, '');
    if (!/^\+?\d{8,15}$/.test(digits)) {
      next.phone = 'Enter a valid primary phone number (8–15 digits).';
    }
    if (altPhone.trim()) {
      const altDigits = altPhone.replace(/[\s\-().]/g, '');
      if (!/^\+?\d{8,15}$/.test(altDigits)) {
        next.altPhone = 'Alternative phone must be 8–15 digits.';
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (city.trim().length < 2) {
      next.city = 'Enter your area, thana, or district.';
    }
    if (shippingAddress.trim().length < 8) {
      next.shippingAddress = 'Enter your complete house/road/area delivery address.';
    }
    return next;
  };

  const handleContinueFromShipping = () => {
    setSubmitError(null);
    const shippingErrors = validateShippingStep();
    if (Object.keys(shippingErrors).length > 0) {
      setErrors(shippingErrors);
      return;
    }
    setErrors({});
    setCheckoutStep(3);
  };

  // Step 3 -> Create Order & route to Step 4 (for Wallet/Card) or Step 5 (for COD)
  const handleProceedFromPaymentSelection = async () => {
    setSubmitError(null);
    if (!agreedTerms) {
      setSubmitError('Please accept the Terms & Conditions and Return Policy to continue.');
      return;
    }

    const shippingErrors = validateShippingStep();
    if (Object.keys(shippingErrors).length > 0) {
      setErrors(shippingErrors);
      setCheckoutStep(2);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          altPhone,
          email,
          division,
          city,
          shippingAddress,
          notes,
          giftWrap,
          quantity,
          currency,
          strapEdition,
          preferredMode,
          deliveryZone,
          paymentMethod,
        }),
      });

      let created: OrderRecord;
      if (isStaticHostResponse(response)) {
        const nowIso = new Date().toISOString();
        const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
        created = {
          orderId: `ORD-NW01-${Date.now().toString(36).toUpperCase()}-${suffix}`,
          createdAt: nowIso,
          updatedAt: nowIso,
          status: 'pending',
          product: PRODUCT_INFO.productName,
          model: PRODUCT_INFO.model,
          strapEdition,
          preferredMode,
          quantity,
          currency,
          unitPrice,
          shippingFee,
          giftWrap,
          totalAmount,
          deliveryZone,
          division,
          paymentMethod,
          paymentStatus: paymentMethod === 'cod' ? 'pending_cod' : 'awaiting_payment',
          trxId: '',
          senderNumber: '',
          customerName: customerName.trim(),
          phone: phone.trim(),
          altPhone: altPhone.trim(),
          email: email.trim().toLowerCase(),
          city: city.trim(),
          shippingAddress: shippingAddress.trim(),
          timeline: [
            {
              status: 'pending',
              label: 'Order received (pending review)',
              timestamp: nowIso,
            },
          ],
        };
        writeStaticOrders([created, ...readStaticOrders()]);
      } else {
        const data = await response.json();
        if (!response.ok || !data?.ok) {
          if (data?.fieldErrors) setErrors(data.fieldErrors);
          setSubmitError(data?.message || 'Unable to create order. Please review your details.');
          return;
        }
        created = data.order as OrderRecord;
      }

      if (paymentMethod === 'cod') {
        setConfirmedOrder(created);
        setCheckoutStep(5);
      } else {
        setPendingOrder(created);
        setSenderNumber(phone);
        setTrxId('');
        setCheckoutStep(4);
      }
    } catch {
      setSubmitError('Network error creating your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Step 4 -> Submit bKash / Nagad / Rocket TrxID Verification
  const handleVerifyWalletPayment = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!pendingOrder) return;
    setSubmitError(null);

    const nextErr: Record<string, string> = {};
    const senderDigits = senderNumber.replace(/[\s\-().]/g, '');
    if (!/^\+?\d{8,15}$/.test(senderDigits)) {
      nextErr.senderNumber = 'Enter the valid wallet mobile number used for payment.';
    }
    if (!/^[A-Za-z0-9]{6,30}$/.test(trxId.trim())) {
      nextErr.trxId = 'Enter the 6–30 character Transaction ID (TrxID) from your wallet SMS.';
    }
    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(pendingOrder.orderId)}/payment-proof`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contact: pendingOrder.phone ?? phone,
            senderNumber: senderNumber.trim(),
            trxId: trxId.trim(),
          }),
        }
      );

      let updatedOrder: OrderRecord;
      if (isStaticHostResponse(response)) {
        const list = readStaticOrders();
        const idx = list.findIndex((o) => o.orderId === pendingOrder.orderId);
        updatedOrder = {
          ...(idx !== -1 ? list[idx] : pendingOrder),
          trxId: trxId.trim().toUpperCase(),
          senderNumber: senderNumber.trim(),
          paymentStatus: 'verification_submitted',
          updatedAt: new Date().toISOString(),
        };
        if (idx !== -1) {
          list[idx] = updatedOrder;
          writeStaticOrders(list);
        }
      } else {
        const data = await response.json();
        if (!response.ok || !data?.ok) {
          setSubmitError(data?.error || 'Could not verify Transaction ID.');
          return;
        }
        updatedOrder = data.order as OrderRecord;
      }

      setConfirmedOrder(updatedOrder);
      setPendingOrder(null);
      setCheckoutStep(5);
    } catch {
      setSubmitError('Network error verifying payment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Step 4 -> Switch unpaid order to COD or another method
  const handleSwitchPaymentMethod = async (nextMethod: PaymentMethod) => {
    if (!pendingOrder) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(pendingOrder.orderId)}/switch-payment`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contact: pendingOrder.phone ?? phone,
            paymentMethod: nextMethod,
          }),
        }
      );

      let updated: OrderRecord;
      if (isStaticHostResponse(response)) {
        const list = readStaticOrders();
        const idx = list.findIndex((o) => o.orderId === pendingOrder.orderId);
        updated = {
          ...(idx !== -1 ? list[idx] : pendingOrder),
          paymentMethod: nextMethod,
          paymentStatus: nextMethod === 'cod' ? 'pending_cod' : 'awaiting_payment',
          trxId: '',
          senderNumber: '',
          updatedAt: new Date().toISOString(),
        };
        if (idx !== -1) {
          list[idx] = updated;
          writeStaticOrders(list);
        }
      } else {
        const data = await response.json();
        if (!response.ok || !data?.ok) {
          setSubmitError(data?.error || 'Could not change payment method.');
          return;
        }
        updated = data.order as OrderRecord;
      }

      if (nextMethod === 'cod') {
        setConfirmedOrder(updated);
        setPendingOrder(null);
        setCheckoutStep(5);
      } else {
        setPaymentMethod(nextMethod);
        setPendingOrder(updated);
      }
    } catch {
      setSubmitError('Network error switching payment method.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyText = async (text: string, which: 'id' | 'wallet' | 'amount') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'id') {
        setCopiedId(true);
        window.setTimeout(() => setCopiedId(false), 1800);
      } else if (which === 'wallet') {
        setCopiedWallet(true);
        window.setTimeout(() => setCopiedWallet(false), 1800);
      } else {
        setCopiedAmount(true);
        window.setTimeout(() => setCopiedAmount(false), 1800);
      }
    } catch {
      // Clipboard unavailable
    }
  };

  const handleDownloadInvoice = (orderObj: OrderRecord) => {
    const payLabel =
      PAYMENT_OPTIONS.find((p) => p.id === orderObj.paymentMethod)?.label ??
      orderObj.paymentMethod;
    const lines = [
      'NOVATECH WEARABLES LTD. — OFFICIAL ORDER INVOICE',
      '==================================================',
      `Order ID:        ${orderObj.orderId}`,
      `Order Date:      ${new Date(orderObj.createdAt).toLocaleString()}`,
      `Order Status:    ${orderObj.status.toUpperCase()}`,
      `Payment Method:  ${payLabel}`,
      `Payment Status:  ${PAYMENT_STATUS_LABEL[orderObj.paymentStatus]}`,
      orderObj.trxId ? `TrxID:           ${orderObj.trxId}` : '',
      '',
      'ITEM DETAILS',
      '------------',
      `Product:         ${orderObj.product} (${orderObj.model})`,
      `Strap Edition:   ${orderObj.strapEdition}`,
      `AI Preset Mode:  ${orderObj.preferredMode}`,
      `Quantity:        ${orderObj.quantity}`,
      `Unit Price:      ${formatMoney(orderObj.unitPrice, orderObj.currency)}`,
      `Shipping Charge: ${formatMoney(orderObj.shippingFee, orderObj.currency)}`,
      `Gift Wrap:       ${orderObj.giftWrap ? 'Yes (Free)' : 'Standard'}`,
      `Total Payable:   ${formatMoney(orderObj.totalAmount, orderObj.currency)}`,
      '',
      'DELIVERY ADDRESS',
      '----------------',
      `Customer:        ${orderObj.customerName}`,
      `Phone:           ${orderObj.phone ?? phone}`,
      `Email:           ${orderObj.email ?? email}`,
      `Location:        ${orderObj.city}, ${orderObj.division}`,
      `Address:         ${orderObj.shippingAddress ?? shippingAddress}`,
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${orderObj.orderId}-invoice.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const runTrackLookup = async (idToTrack: string, contactToTrack: string) => {
    setTrackingError(null);
    setTrackedOrder(null);
    setProofFeedback(null);
    setConfirmCancel(false);
    if (!idToTrack.trim() || !contactToTrack.trim()) {
      setTrackingError('Enter both your Order ID and matching phone number or email.');
      return;
    }

    setTrackingLoading(true);
    try {
      const params = new URLSearchParams({
        orderId: idToTrack.trim(),
        contact: contactToTrack.trim(),
      });
      const response = await fetch(`/api/orders/track?${params.toString()}`);

      if (isStaticHostResponse(response)) {
        const list = readStaticOrders();
        const match = list.find(
          (o) =>
            o.orderId.toUpperCase() === idToTrack.trim().toUpperCase() &&
            matchesStaticOwner(o, contactToTrack)
        );
        if (!match) {
          setTrackingError('No order found matching that Order ID and phone/email.');
          return;
        }
        setTrackedOrder(match);
        return;
      }

      const data = await response.json();
      if (!response.ok || !data?.ok) {
        setTrackingError(data?.error || 'Order not found.');
        return;
      }
      setTrackedOrder(data.order as OrderRecord);
    } catch {
      setTrackingError('Unable to reach order tracking right now.');
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleTrackSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void runTrackLookup(trackOrderId, trackContact);
  };

  const handleSubmitProofInTracker = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!trackedOrder) return;
    setProofFeedback(null);
    setProofLoading(true);
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(trackedOrder.orderId)}/payment-proof`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contact: trackContact.trim(),
            senderNumber: proofSender.trim(),
            trxId: proofTrxId.trim(),
          }),
        }
      );

      if (isStaticHostResponse(response)) {
        const list = readStaticOrders();
        const idx = list.findIndex((o) => o.orderId === trackedOrder.orderId);
        if (idx !== -1) {
          list[idx] = {
            ...list[idx],
            trxId: proofTrxId.trim().toUpperCase(),
            senderNumber: proofSender.trim(),
            paymentStatus: 'verification_submitted',
            updatedAt: new Date().toISOString(),
          };
          writeStaticOrders(list);
        }
        setProofFeedback('Transaction ID submitted for verification.');
        setProofTrxId('');
        setProofSender('');
        await runTrackLookup(trackedOrder.orderId, trackContact);
        return;
      }

      const data = await response.json();
      if (!response.ok || !data?.ok) {
        setProofFeedback(data?.error || 'Could not submit payment TrxID.');
        return;
      }
      setProofFeedback(data.message || 'Transaction ID submitted for verification.');
      setProofTrxId('');
      setProofSender('');
      await runTrackLookup(trackedOrder.orderId, trackContact);
    } catch {
      setProofFeedback('Network error submitting TrxID.');
    } finally {
      setProofLoading(false);
    }
  };

  const handleCustomerCancel = async () => {
    if (!trackedOrder) return;
    setCancelLoading(true);
    try {
      const response = await fetch(
        `/api/orders/${encodeURIComponent(trackedOrder.orderId)}/cancel`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contact: trackContact.trim() }),
        }
      );

      if (isStaticHostResponse(response)) {
        const list = readStaticOrders();
        const idx = list.findIndex((o) => o.orderId === trackedOrder.orderId);
        if (idx !== -1 && list[idx].status === 'pending') {
          const nowIso = new Date().toISOString();
          list[idx] = {
            ...list[idx],
            status: 'cancelled',
            updatedAt: nowIso,
            timeline: [
              ...(list[idx].timeline || []),
              {
                status: 'cancelled',
                label: 'Cancelled by customer before dispatch confirmation',
                timestamp: nowIso,
              },
            ],
          };
          writeStaticOrders(list);
        }
        setConfirmCancel(false);
        await runTrackLookup(trackedOrder.orderId, trackContact);
        return;
      }

      const data = await response.json();
      if (!response.ok || !data?.ok) {
        setTrackingError(data?.error || 'Unable to cancel this order.');
        return;
      }
      setConfirmCancel(false);
      await runTrackLookup(trackedOrder.orderId, trackContact);
    } catch {
      setTrackingError('Network error cancelling order.');
    } finally {
      setCancelLoading(false);
    }
  };

  const startNewOrder = () => {
    setConfirmedOrder(null);
    setPendingOrder(null);
    setErrors({});
    setSubmitError(null);
    setTrxId('');
    setCheckoutStep(1);
  };

  const statusSteps: OrderStatus[] = [
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
  ];

  const activeMfsWallet =
    pendingOrder &&
    (pendingOrder.paymentMethod === 'bkash' ||
      pendingOrder.paymentMethod === 'nagad' ||
      pendingOrder.paymentMethod === 'rocket')
      ? wallets[pendingOrder.paymentMethod]
      : null;

  const activePaymentMeta =
    PAYMENT_OPTIONS.find((p) => p.id === (pendingOrder?.paymentMethod ?? paymentMethod)) ??
    PAYMENT_OPTIONS[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="NovaWatch AI Step-by-Step Checkout"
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
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-[#121E36] via-[#0B1222] to-[#060912] shadow-2xl shadow-blue-950/50"
          >
            {/* Top Luminous Gradient Edge */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#38BDF8] via-[#3B82F6] to-[#6366F1]"
            />

            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB]/25 to-[#6366F1]/25 text-[#93C5FD]">
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-base font-semibold text-[#F8FAFC] sm:text-lg">
                    {PRODUCT_INFO.productName} ({PRODUCT_INFO.model}) Checkout
                  </h2>
                  <p className="text-[11px] text-[#9EB0C7]">
                    Step-by-step Checkout · COD · bKash · Nagad · Rocket · Card
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-white/10 bg-[#080F1D] p-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('order')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      activeTab === 'order'
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white'
                        : 'text-[#9EB0C7] hover:text-white'
                    }`}
                  >
                    Checkout
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('track')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      activeTab === 'track'
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-white'
                        : 'text-[#9EB0C7] hover:text-white'
                    }`}
                  >
                    Track &amp; Manage Order
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Checkout Window"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#9EB0C7] transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Rokomari Step-by-Step Progress Strip (when on Checkout tab) */}
            {activeTab === 'order' && (
              <div className="border-b border-white/10 bg-[#070C18] px-6 py-3">
                <div className="grid grid-cols-5 gap-2">
                  {STEP_LABELS.map((item) => {
                    const isActive = checkoutStep === item.step;
                    const isDone = checkoutStep > item.step;
                    const canClickBack =
                      item.step < checkoutStep && checkoutStep < 4 && !confirmedOrder;
                    return (
                      <button
                        key={item.step}
                        type="button"
                        disabled={!canClickBack}
                        onClick={() => canClickBack && setCheckoutStep(item.step as CheckoutStep)}
                        className={`text-left ${canClickBack ? 'cursor-pointer' : 'cursor-default'}`}
                      >
                        <div
                          className={`h-1.5 rounded-full transition-colors ${
                            isDone
                              ? 'bg-emerald-400'
                              : isActive
                                ? 'bg-gradient-to-r from-[#38BDF8] to-[#3B82F6]'
                                : 'bg-white/10'
                          }`}
                        />
                        <p
                          className={`mt-1.5 truncate text-[11px] font-medium ${
                            isActive
                              ? 'text-white'
                              : isDone
                                ? 'text-emerald-300'
                                : 'text-[#64748B]'
                          }`}
                        >
                          {item.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Main Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'track' ? (
                /* Track & Manage Existing Order Tab */
                <div className="mx-auto max-w-2xl space-y-6">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-white">
                      Track &amp; Manage Your Order
                    </h3>
                    <p className="mt-1 text-xs text-[#B2C0D4]">
                      Enter your Order ID and matching phone or email to view 5-stage progress,
                      courier tracking, submit bKash/Nagad/Rocket TrxID, or cancel a pending order.
                    </p>
                  </div>

                  <form onSubmit={handleTrackSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="track-order-id"
                          className="block text-xs font-medium text-[#CBD5E1]"
                        >
                          Order ID
                        </label>
                        <input
                          id="track-order-id"
                          type="text"
                          value={trackOrderId}
                          onChange={(e) => setTrackOrderId(e.target.value)}
                          placeholder="ORD-NW01-..."
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#090F1C] px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="track-contact"
                          className="block text-xs font-medium text-[#CBD5E1]"
                        >
                          Phone Number or Email
                        </label>
                        <input
                          id="track-contact"
                          type="text"
                          value={trackContact}
                          onChange={(e) => setTrackContact(e.target.value)}
                          placeholder="017... or you@email.com"
                          className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#090F1C] px-3.5 py-2.5 text-sm text-white placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={trackingLoading}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-5 py-2 text-xs font-semibold text-white transition-all hover:brightness-110 disabled:opacity-60 cursor-pointer"
                    >
                      <Search className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{trackingLoading ? 'Checking...' : 'Find Order'}</span>
                    </button>
                  </form>

                  {trackingError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200"
                    >
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                        aria-hidden="true"
                      />
                      <span>{trackingError}</span>
                    </div>
                  )}

                  {trackedOrder && (
                    <div className="space-y-5 rounded-xl border border-white/15 bg-[#091020] p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                        <div>
                          <p className="font-mono text-xs text-[#93C5FD]">
                            {trackedOrder.orderId}
                          </p>
                          <h4 className="mt-0.5 font-display text-base font-semibold text-white">
                            {trackedOrder.customerName} · {trackedOrder.quantity}×{' '}
                            {trackedOrder.model}
                          </h4>
                          <p className="mt-0.5 text-xs text-[#9EB0C7]">
                            {trackedOrder.strapEdition} · {trackedOrder.city},{' '}
                            {trackedOrder.division}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-1.5">
                          <span className="rounded-lg border border-[#3B82F6]/30 bg-[#2563EB]/20 px-3 py-1 font-mono text-xs font-semibold uppercase text-[#93C5FD]">
                            {trackedOrder.status}
                          </span>
                          <span className="text-[11px] text-[#CBD5E1]">
                            {PAYMENT_STATUS_LABEL[trackedOrder.paymentStatus]}
                          </span>
                        </div>
                      </div>

                      {trackedOrder.status === 'cancelled' ? (
                        <div className="rounded-lg border border-red-500/25 bg-red-500/10 px-4 py-3 text-xs text-red-200">
                          This order has been cancelled. Place a new order anytime from Checkout.
                        </div>
                      ) : (
                        <div className="grid grid-cols-5 gap-2">
                          {statusSteps.map((step, index) => {
                            const activeIndex = statusSteps.indexOf(trackedOrder.status);
                            const reached = index <= activeIndex;
                            return (
                              <div key={step} className="space-y-1.5">
                                <div
                                  className={`h-1.5 rounded-full ${
                                    reached
                                      ? 'bg-gradient-to-r from-[#38BDF8] to-[#3B82F6]'
                                      : 'bg-white/10'
                                  }`}
                                />
                                <p
                                  className={`text-[11px] font-medium capitalize ${
                                    reached ? 'text-white' : 'text-[#64748B]'
                                  }`}
                                >
                                  {step}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {(trackedOrder.courierName ||
                        trackedOrder.trackingCode ||
                        trackedOrder.adminNote) && (
                        <div className="rounded-lg border border-[#3B82F6]/25 bg-[#0F1B33] p-3.5 text-xs">
                          <p className="font-semibold text-[#93C5FD]">Courier &amp; Dispatch Info</p>
                          <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-[#E2E8F0]">
                            {trackedOrder.courierName && (
                              <span>Courier: {trackedOrder.courierName}</span>
                            )}
                            {trackedOrder.trackingCode && (
                              <span className="font-mono">
                                Parcel Code: {trackedOrder.trackingCode}
                              </span>
                            )}
                          </div>
                          {trackedOrder.adminNote && (
                            <p className="mt-1 text-[#B2C0D4]">{trackedOrder.adminNote}</p>
                          )}
                        </div>
                      )}

                      <div className="rounded-lg border border-white/10 bg-[#060A14] p-4 text-xs space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-[#8494AA]">Payment Method: </span>
                            <span className="font-semibold text-white">
                              {
                                PAYMENT_OPTIONS.find((p) => p.id === trackedOrder.paymentMethod)
                                  ?.label
                              }
                            </span>
                            {trackedOrder.trxId && (
                              <span className="ml-2 font-mono text-[#93C5FD]">
                                (TrxID: {trackedOrder.trxId})
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-sm font-semibold text-white">
                            {formatMoney(trackedOrder.totalAmount, trackedOrder.currency)}
                          </span>
                        </div>

                        {trackedOrder.status !== 'cancelled' &&
                          trackedOrder.paymentMethod !== 'cod' &&
                          trackedOrder.paymentStatus !== 'paid' && (
                            <form
                              onSubmit={handleSubmitProofInTracker}
                              className="space-y-3 border-t border-white/10 pt-3"
                            >
                              <p className="font-medium text-[#CBD5E1]">
                                {trackedOrder.trxId
                                  ? 'Update Transaction ID (TrxID)'
                                  : 'Submit bKash / Nagad / Rocket Transaction ID'}
                              </p>
                              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                <input
                                  type="tel"
                                  required
                                  value={proofSender}
                                  onChange={(e) => setProofSender(e.target.value)}
                                  placeholder="Sender wallet number (017...)"
                                  className="h-9 rounded-lg border border-white/15 bg-[#0B1222] px-3 text-xs text-white placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                                />
                                <input
                                  type="text"
                                  required
                                  value={proofTrxId}
                                  onChange={(e) => setProofTrxId(e.target.value)}
                                  placeholder="Transaction ID (e.g., BKH8X21M)"
                                  className="h-9 rounded-lg border border-white/15 bg-[#0B1222] px-3 font-mono text-xs uppercase text-white placeholder:font-sans placeholder:normal-case placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                                />
                              </div>
                              <div className="flex flex-wrap items-center gap-3">
                                <button
                                  type="submit"
                                  disabled={proofLoading}
                                  className="h-8 rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer"
                                >
                                  {proofLoading ? 'Submitting...' : 'Submit Payment TrxID'}
                                </button>
                                {proofFeedback && (
                                  <span className="text-xs text-[#93C5FD]">{proofFeedback}</span>
                                )}
                              </div>
                            </form>
                          )}
                      </div>

                      {trackedOrder.timeline && trackedOrder.timeline.length > 0 && (
                        <div className="space-y-2 border-t border-white/10 pt-4">
                          <p className="text-xs font-semibold text-[#F8FAFC]">Order Timeline</p>
                          <div className="space-y-2">
                            {trackedOrder.timeline.map((entry, idx) => (
                              <div
                                key={`${entry.status}-${idx}`}
                                className="flex items-start justify-between gap-3 text-xs"
                              >
                                <span className="text-[#CBD5E1]">· {entry.label}</span>
                                <span className="shrink-0 font-mono text-[11px] text-[#7C8BA1]">
                                  {new Date(entry.timestamp).toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {trackedOrder.status === 'pending' && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                          <p className="text-[11px] text-[#94A3B8]">
                            Need to cancel before dispatch confirmation?
                          </p>
                          {confirmCancel ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={cancelLoading}
                                onClick={() => void handleCustomerCancel()}
                                className="h-8 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-500 cursor-pointer"
                              >
                                {cancelLoading ? 'Cancelling...' : 'Confirm Cancel'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancel(false)}
                                className="h-8 rounded-lg border border-white/15 px-3 text-xs text-[#CBD5E1] hover:text-white cursor-pointer"
                              >
                                Keep Order
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancel(true)}
                              className="h-8 rounded-lg border border-red-500/30 bg-red-500/10 px-3 text-xs font-medium text-red-300 hover:bg-red-500/20 cursor-pointer"
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : checkoutStep === 5 && confirmedOrder ? (
                /* STEP 5: Confirmed Order Receipt */
                <div className="mx-auto max-w-2xl space-y-6">
                  <div className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                    <CheckCircle2
                      className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-display text-lg font-semibold text-white">
                        Order Confirmed — Thank You, {confirmedOrder.customerName}!
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                        Your {PRODUCT_INFO.productName} ({PRODUCT_INFO.model}) order has been
                        received with payment status{' '}
                        <span className="font-semibold text-white">
                          {PAYMENT_STATUS_LABEL[confirmedOrder.paymentStatus]}
                        </span>
                        .
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 rounded-xl border border-white/15 bg-[#080D18] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                      <div>
                        <span className="text-[11px] font-medium text-[#93C5FD]">Order ID</span>
                        <p className="mt-0.5 font-mono text-base font-semibold text-white">
                          {confirmedOrder.orderId}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void copyText(confirmedOrder.orderId, 'id')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#10182B] px-3 py-1.5 text-xs font-medium text-white hover:border-white/30 cursor-pointer"
                      >
                        {copiedId ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{copiedId ? 'Copied ID' : 'Copy Order ID'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <p className="font-semibold text-[#F8FAFC]">Item &amp; Edition</p>
                        <p className="text-[#B2C0D4]">
                          {confirmedOrder.quantity}× {confirmedOrder.product} (
                          {confirmedOrder.model})
                        </p>
                        <p className="text-[#B2C0D4]">Strap: {confirmedOrder.strapEdition}</p>
                        <p className="text-[#93C5FD]">AI Preset: {confirmedOrder.preferredMode}</p>
                        {confirmedOrder.giftWrap && (
                          <p className="text-emerald-300">Gift Wrap Included (Free)</p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <p className="font-semibold text-[#F8FAFC]">Delivery &amp; Payment</p>
                        <p className="text-[#B2C0D4]">
                          {confirmedOrder.city}, {confirmedOrder.division} —{' '}
                          {confirmedOrder.shippingAddress}
                        </p>
                        <p className="text-[#B2C0D4]">
                          Method:{' '}
                          {
                            PAYMENT_OPTIONS.find((p) => p.id === confirmedOrder.paymentMethod)
                              ?.label
                          }
                          {confirmedOrder.trxId ? ` · TrxID: ${confirmedOrder.trxId}` : ''}
                        </p>
                        <p className="font-mono font-semibold text-white">
                          Total: {formatMoney(confirmedOrder.totalAmount, confirmedOrder.currency)}{' '}
                          (incl.{' '}
                          {formatMoney(confirmedOrder.shippingFee, confirmedOrder.currency)}{' '}
                          delivery)
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                      <button
                        type="button"
                        onClick={() => handleDownloadInvoice(confirmedOrder)}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#10182B] px-4 py-2 text-xs font-medium text-white hover:border-white/30 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Download Invoice</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setTrackOrderId(confirmedOrder.orderId);
                          setTrackContact(confirmedOrder.phone ?? phone);
                          setActiveTab('track');
                          void runTrackLookup(
                            confirmedOrder.orderId,
                            confirmedOrder.phone ?? phone
                          );
                        }}
                        className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:brightness-110 cursor-pointer"
                      >
                        <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Track Order Live</span>
                      </button>

                      <button
                        type="button"
                        onClick={startNewOrder}
                        className="inline-flex min-h-[40px] items-center rounded-lg px-3 py-2 text-xs font-medium text-[#9EB0C7] hover:text-white cursor-pointer"
                      >
                        Place Another Order
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* STEPS 1–4: Step-by-Step Rokomari Checkout + Persistent Summary Sidebar */
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Left 7 Columns: Active Step View */}
                  <div className="lg:col-span-7 space-y-5">
                    {submitError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200"
                      >
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                          aria-hidden="true"
                        />
                        <span>{submitError}</span>
                      </div>
                    )}

                    {/* STEP 1: CART & HARDWARE CONFIGURATION */}
                    {checkoutStep === 1 && (
                      <div className="rounded-xl border border-white/10 bg-[#091020] p-5 space-y-5">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                          <h3 className="font-display text-base font-semibold text-white">
                            Step 1: Review Watch &amp; Edition
                          </h3>
                          <span className="font-mono text-xs text-[#93C5FD]">NW-01</span>
                        </div>

                        <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#060B16] p-4">
                          <img
                            src={WATCH_IMAGES.heroShowcase}
                            alt="NovaWatch AI NW-01"
                            className="h-20 w-20 rounded-lg border border-white/10 object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <h4 className="font-display text-sm font-semibold text-white">
                              {PRODUCT_INFO.productName} — Model {PRODUCT_INFO.model}
                            </h4>
                            <p className="mt-0.5 text-xs text-[#9EB0C7]">
                              Titanium Case · Sapphire Crystal · 12-Day Battery · Magnetic Fast
                              Charger Included
                            </p>
                            <p className="mt-1.5 font-mono text-sm font-semibold text-[#93C5FD]">
                              {formatMoney(unitPrice, currency)} / unit
                            </p>
                          </div>
                        </div>

                        {/* Currency & Quantity */}
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <p className="text-xs font-medium text-[#CBD5E1]">Billing Currency</p>
                            <div className="mt-1.5 inline-flex rounded-lg border border-white/10 bg-[#060B16] p-1">
                              <button
                                type="button"
                                onClick={() => setCurrency('BDT')}
                                className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                                  currency === 'BDT'
                                    ? 'bg-[#2563EB] text-white'
                                    : 'text-[#9EB0C7] hover:text-white'
                                }`}
                              >
                                BDT (৳17,500)
                              </button>
                              <button
                                type="button"
                                onClick={() => setCurrency('USD')}
                                className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                                  currency === 'USD'
                                    ? 'bg-[#2563EB] text-white'
                                    : 'text-[#9EB0C7] hover:text-white'
                                }`}
                              >
                                USD ($149)
                              </button>
                            </div>
                          </div>

                          <div>
                            <p className="text-xs font-medium text-[#CBD5E1]">Quantity</p>
                            <div className="mt-1.5 inline-flex items-center rounded-lg border border-white/15 bg-[#060B16]">
                              <button
                                type="button"
                                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                aria-label="Decrease quantity"
                                className="flex h-9 w-9 items-center justify-center text-[#CBD5E1] hover:text-white cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-8 text-center font-mono text-sm font-semibold text-white">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                                aria-label="Increase quantity"
                                className="flex h-9 w-9 items-center justify-center text-[#CBD5E1] hover:text-white cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Strap Finish */}
                        <div>
                          <p className="text-xs font-medium text-[#CBD5E1]">Select Strap Finish</p>
                          <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {STRAP_OPTIONS.map((strap) => (
                              <button
                                key={strap}
                                type="button"
                                onClick={() => setStrapEdition(strap)}
                                className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-all cursor-pointer ${
                                  strapEdition === strap
                                    ? 'border-[#3B82F6] bg-[#2563EB]/20 text-white'
                                    : 'border-white/10 bg-[#060B16] text-[#9EB0C7] hover:text-white'
                                }`}
                              >
                                {strap}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* AI Mode + Gift Wrap */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="order-ai-mode"
                              className="block text-xs font-medium text-[#CBD5E1]"
                            >
                              Pre-loaded AI Roast Mode
                            </label>
                            <select
                              id="order-ai-mode"
                              value={preferredMode}
                              onChange={(e) => setPreferredMode(e.target.value)}
                              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060B16] px-3 py-2.5 text-xs text-white focus:border-[#3B82F6] focus:outline-none"
                            >
                              <option value="Study Mode">Study Mode</option>
                              <option value="Office Meeting Mode">Office Meeting Mode</option>
                              <option value="Desi Mom Mode">Desi Mom Mode</option>
                            </select>
                          </div>

                          <div className="flex items-end">
                            <label className="flex h-10 w-full items-center gap-2.5 rounded-lg border border-white/10 bg-[#060B16] px-3 text-xs text-[#CBD5E1] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={giftWrap}
                                onChange={(e) => setGiftWrap(e.target.checked)}
                                className="h-4 w-4 rounded border-white/25 bg-[#060B16] text-[#2563EB]"
                              />
                              <Gift className="h-4 w-4 text-[#93C5FD]" aria-hidden="true" />
                              <span>Add Rokomari-style Gift Wrap (Free)</span>
                            </label>
                          </div>
                        </div>

                        <div className="flex justify-end border-t border-white/10 pt-4">
                          <button
                            type="button"
                            onClick={() => setCheckoutStep(2)}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-6 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-950/40 hover:brightness-110 cursor-pointer"
                          >
                            <span>Continue to Shipping Address</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* STEP 2: SHIPPING ADDRESS */}
                    {checkoutStep === 2 && (
                      <div className="rounded-xl border border-white/10 bg-[#091020] p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-white">
                            <Truck className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                            <span>Step 2: Shipping Address</span>
                          </h3>
                          <span className="text-[11px] text-[#93C5FD]">Doorstep Courier</span>
                        </div>

                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="order-name"
                              className="block text-xs font-medium text-[#CBD5E1]"
                            >
                              Full Name <span className="text-[#3B82F6]">*</span>
                            </label>
                            <input
                              id="order-name"
                              type="text"
                              value={customerName}
                              onChange={(e) => {
                                setCustomerName(e.target.value);
                                clearFieldError('customerName');
                              }}
                              placeholder="Your full name"
                              className="mt-1 w-full rounded-lg border border-white/15 bg-[#060B16] px-3 py-2 text-sm text-white placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                            />
                            {errors.customerName && (
                              <p className="mt-1 text-xs text-red-400">{errors.customerName}</p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="order-email"
                              className="block text-xs font-medium text-[#CBD5E1]"
                            >
                              Email Address <span className="text-[#3B82F6]">*</span>
                            </label>
                            <input
                              id="order-email"
                              type="email"
                              value={email}
                              onChange={(e) => {
                                setEmail(e.target.value);
                                clearFieldError('email');
                              }}
                              placeholder="you@example.com"
                              className="mt-1 w-full rounded-lg border border-white/15 bg-[#060B16] px-3 py-2 text-sm text-white placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                            />
                            {errors.email && (
                              <p className="mt-1 text-xs text-red-400">{errors.email}</p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="order-phone"
                              className="block text-xs font-medium text-[#CBD5E1]"
                            >
                              Phone Number <span className="text-[#3B82F6]">*</span>
                            </label>
                            <input
                              id="order-phone"
                              type="tel"
                              value={phone}
                              onChange={(e) => {
                                setPhone(e.target.value);
                                clearFieldError('phone');
                              }}
                              placeholder="017XXXXXXXX"
                              className="mt-1 w-full rounded-lg border border-white/15 bg-[#060B16] px-3 py-2 font-mono text-sm text-white placeholder:font-sans placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                            />
                            {errors.phone && (
                              <p className="mt-1 text-xs text-red-400">{errors.phone}</p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="order-alt-phone"
                              className="block text-xs font-medium text-[#CBD5E1]"
                            >
                              Alternative Phone (Optional)
                            </label>
                            <input
                              id="order-alt-phone"
                              type="tel"
                              value={altPhone}
                              onChange={(e) => {
                                setAltPhone(e.target.value);
                                clearFieldError('altPhone');
                              }}
                              placeholder="Backup number"
                              className="mt-1 w-full rounded-lg border border-white/15 bg-[#060B16] px-3 py-2 font-mono text-sm text-white placeholder:font-sans placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                            />
                            {errors.altPhone && (
                              <p className="mt-1 text-xs text-red-400">{errors.altPhone}</p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="order-division"
                              className="block text-xs font-medium text-[#CBD5E1]"
                            >
                              Division / Region <span className="text-[#3B82F6]">*</span>
                            </label>
                            <select
                              id="order-division"
                              value={division}
                              onChange={(e) => handleDivisionChange(e.target.value)}
                              className="mt-1 w-full rounded-lg border border-white/15 bg-[#060B16] px-3 py-2 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                            >
                              {DIVISIONS.map((div) => (
                                <option key={div} value={div}>
                                  {div}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor="order-city"
                              className="block text-xs font-medium text-[#CBD5E1]"
                            >
                              Area / Thana / District <span className="text-[#3B82F6]">*</span>
                            </label>
                            <input
                              id="order-city"
                              type="text"
                              value={city}
                              onChange={(e) => {
                                setCity(e.target.value);
                                clearFieldError('city');
                              }}
                              placeholder="e.g., Dhanmondi / Mirpur"
                              className="mt-1 w-full rounded-lg border border-white/15 bg-[#060B16] px-3 py-2 text-sm text-white placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                            />
                            {errors.city && (
                              <p className="mt-1 text-xs text-red-400">{errors.city}</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="order-address"
                            className="block text-xs font-medium text-[#CBD5E1]"
                          >
                            Full Delivery Address <span className="text-[#3B82F6]">*</span>
                          </label>
                          <textarea
                            id="order-address"
                            rows={2}
                            value={shippingAddress}
                            onChange={(e) => {
                              setShippingAddress(e.target.value);
                              clearFieldError('shippingAddress');
                            }}
                            placeholder="House, Floor, Road, Block / Village, Landmark"
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#060B16] px-3 py-2 text-sm text-white placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                          />
                          {errors.shippingAddress && (
                            <p className="mt-1 text-xs text-red-400">{errors.shippingAddress}</p>
                          )}
                        </div>

                        <div>
                          <p className="text-xs font-medium text-[#CBD5E1]">Courier Zone</p>
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {DELIVERY_OPTIONS.map((zone) => {
                              const fee = currency === 'USD' ? zone.feeUsd : zone.feeBdt;
                              return (
                                <button
                                  key={zone.id}
                                  type="button"
                                  onClick={() => setDeliveryZone(zone.id)}
                                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-all cursor-pointer ${
                                    deliveryZone === zone.id
                                      ? 'border-[#3B82F6] bg-[#2563EB]/20 text-white'
                                      : 'border-white/10 bg-[#060B16] text-[#9EB0C7] hover:text-white'
                                  }`}
                                >
                                  <span>
                                    {zone.label}{' '}
                                    <span className="block text-[11px] text-[#7C8BA1]">
                                      {zone.eta}
                                    </span>
                                  </span>
                                  <span className="font-mono font-semibold text-[#93C5FD]">
                                    {formatMoney(fee, currency)}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="order-note"
                            className="block text-xs font-medium text-[#CBD5E1]"
                          >
                            Delivery Note (Optional)
                          </label>
                          <input
                            id="order-note"
                            type="text"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Call before arrival or landmark..."
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#060B16] px-3 py-2 text-xs text-white placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                          <button
                            type="button"
                            onClick={() => setCheckoutStep(1)}
                            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:text-white cursor-pointer"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Back to Cart</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleContinueFromShipping}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-6 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-950/40 hover:brightness-110 cursor-pointer"
                          >
                            <span>Continue to Payment</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* STEP 3: ROKOMARI-STYLE PAYMENT METHOD SELECTION */}
                    {checkoutStep === 3 && (
                      <div className="rounded-xl border border-white/10 bg-[#091020] p-5 space-y-5">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-white">
                            <Wallet className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                            <span>Step 3: Choose Payment Method</span>
                          </h3>
                          <span className="text-[11px] text-[#93C5FD]">Secure Checkout</span>
                        </div>

                        <div className="space-y-2.5">
                          {PAYMENT_OPTIONS.map((option) => {
                            const selected = paymentMethod === option.id;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                onClick={() => setPaymentMethod(option.id)}
                                className={`flex w-full items-center justify-between gap-4 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                                  selected
                                    ? 'border-[#3B82F6] bg-[#2563EB]/20 shadow-md shadow-blue-950/30'
                                    : 'border-white/10 bg-[#060B16] hover:border-white/25'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <span
                                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                      selected ? 'border-[#60A5FA] bg-[#2563EB]' : 'border-white/30'
                                    }`}
                                  >
                                    {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                                  </span>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className={`text-sm font-semibold ${option.accent}`}>
                                        {option.label}
                                      </span>
                                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-[#CBD5E1]">
                                        {option.badge}
                                      </span>
                                    </div>
                                    <p className="mt-0.5 text-xs text-[#9EB0C7]">
                                      {option.sublabel}
                                    </p>
                                  </div>
                                </div>

                                {option.isMfs ? (
                                  <Smartphone className="h-4 w-4 shrink-0 text-[#94A3B8]" />
                                ) : (
                                  <CreditCard className="h-4 w-4 shrink-0 text-[#94A3B8]" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        <label className="flex items-start gap-2.5 rounded-lg border border-white/10 bg-[#060B16] p-3 text-xs text-[#CBD5E1] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={agreedTerms}
                            onChange={(e) => setAgreedTerms(e.target.checked)}
                            className="mt-0.5 h-4 w-4 rounded border-white/25 bg-[#060B16] text-[#2563EB]"
                          />
                          <span>
                            I agree to NovaTech Wearables Terms &amp; Conditions, 7-day replacement
                            policy, and confirm my shipping contact ({phone}) is reachable.
                          </span>
                        </label>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                          <button
                            type="button"
                            onClick={() => setCheckoutStep(2)}
                            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[#CBD5E1] hover:text-white cursor-pointer"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit Shipping</span>
                          </button>

                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => void handleProceedFromPaymentSelection()}
                            className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 hover:brightness-110 disabled:opacity-60 cursor-pointer"
                          >
                            <span>
                              {submitting
                                ? 'Creating Order...'
                                : paymentMethod === 'cod'
                                  ? `Confirm COD Order · ${formatMoney(totalAmount, currency)}`
                                  : `Proceed to ${selectedPayment.label} Pay →`}
                            </span>
                          </button>
                        </div>
                      </div>
                    )}

                    {/* STEP 4: DEDICATED PAYMENT GATEWAY / WALLET VERIFICATION SCREEN */}
                    {checkoutStep === 4 && pendingOrder && (
                      <div className="overflow-hidden rounded-xl border border-white/15 bg-[#091020]">
                        {/* Branded Wallet / Card Header */}
                        <div
                          className={`border-b border-white/10 bg-gradient-to-r ${activePaymentMeta.headerGradient} px-5 py-4`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-[11px] font-medium uppercase tracking-wider text-white/80">
                                Step 4 · {activePaymentMeta.label} Payment
                              </p>
                              <h3 className="mt-0.5 font-display text-lg font-semibold text-white">
                                Complete Payment for {pendingOrder.orderId}
                              </h3>
                            </div>
                            <div className="text-right">
                              <span className="block text-[11px] text-white/75">
                                Payable Amount
                              </span>
                              <span className="font-mono text-xl font-bold text-white">
                                {formatMoney(pendingOrder.totalAmount, pendingOrder.currency)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {activeMfsWallet ? (
                          <form onSubmit={handleVerifyWalletPayment} className="space-y-5 p-5">
                            {/* Merchant Account & Amount Quick-Copy Card */}
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div className="rounded-xl border border-white/10 bg-[#060B16] p-3.5">
                                <span className="text-[11px] text-[#9EB0C7]">
                                  {activePaymentMeta.label} {activeMfsWallet.accountType} Number
                                </span>
                                <div className="mt-1 flex items-center justify-between gap-2">
                                  <span className="font-mono text-base font-semibold text-white">
                                    {activeMfsWallet.accountNumber}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void copyText(activeMfsWallet.accountNumber, 'wallet')
                                    }
                                    className="inline-flex items-center gap-1 rounded border border-white/15 bg-[#0D172B] px-2 py-1 text-[11px] text-[#CBD5E1] hover:text-white cursor-pointer"
                                  >
                                    {copiedWallet ? (
                                      <Check className="h-3 w-3 text-emerald-400" />
                                    ) : (
                                      <Copy className="h-3 w-3" />
                                    )}
                                    <span>{copiedWallet ? 'Copied' : 'Copy'}</span>
                                  </button>
                                </div>
                              </div>

                              <div className="rounded-xl border border-white/10 bg-[#060B16] p-3.5">
                                <span className="text-[11px] text-[#9EB0C7]">
                                  Exact Amount &amp; Reference
                                </span>
                                <div className="mt-1 flex items-center justify-between gap-2">
                                  <span className="font-mono text-base font-semibold text-[#93C5FD]">
                                    {formatMoney(
                                      pendingOrder.totalAmount,
                                      pendingOrder.currency
                                    )}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void copyText(String(pendingOrder.totalAmount), 'amount')
                                    }
                                    className="inline-flex items-center gap-1 rounded border border-white/15 bg-[#0D172B] px-2 py-1 text-[11px] text-[#CBD5E1] hover:text-white cursor-pointer"
                                  >
                                    {copiedAmount ? (
                                      <Check className="h-3 w-3 text-emerald-400" />
                                    ) : (
                                      <Copy className="h-3 w-3" />
                                    )}
                                    <span>{copiedAmount ? 'Copied' : 'Copy'}</span>
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Step-by-Step Wallet Guide */}
                            <div className="rounded-xl border border-white/10 bg-[#060B16] p-4 text-xs text-[#CBD5E1] space-y-1.5">
                              <p className="font-semibold text-white">
                                How to Pay via {activePaymentMeta.label}:
                              </p>
                              <p>
                                1. Open your <strong className="text-white">{activePaymentMeta.label}</strong>{' '}
                                app and select <strong className="text-white">Payment / Send Money</strong>.
                              </p>
                              <p>
                                2. Enter Wallet Number{' '}
                                <span className="font-mono text-[#93C5FD]">
                                  {activeMfsWallet.accountNumber}
                                </span>{' '}
                                and amount{' '}
                                <span className="font-mono text-[#93C5FD]">
                                  {formatMoney(pendingOrder.totalAmount, pendingOrder.currency)}
                                </span>
                                .
                              </p>
                              <p>
                                3. Set Reference to{' '}
                                <span className="font-mono text-white">{pendingOrder.orderId}</span>
                                , confirm with your wallet PIN inside the {activePaymentMeta.label}{' '}
                                app, then enter the <strong className="text-white">TrxID</strong>{' '}
                                below. (Never enter your wallet PIN on this website.)
                              </p>
                            </div>

                            {/* TrxID Verification Form */}
                            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                              <div>
                                <label
                                  htmlFor="step4-sender"
                                  className="block text-xs font-medium text-[#CBD5E1]"
                                >
                                  Your {activePaymentMeta.label} Number{' '}
                                  <span className="text-[#3B82F6]">*</span>
                                </label>
                                <input
                                  id="step4-sender"
                                  type="tel"
                                  required
                                  value={senderNumber}
                                  onChange={(e) => {
                                    setSenderNumber(e.target.value);
                                    clearFieldError('senderNumber');
                                  }}
                                  placeholder="017XXXXXXXX"
                                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060B16] px-3 py-2.5 font-mono text-sm text-white placeholder:font-sans placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                                />
                                {errors.senderNumber && (
                                  <p className="mt-1 text-xs text-red-400">
                                    {errors.senderNumber}
                                  </p>
                                )}
                              </div>

                              <div>
                                <label
                                  htmlFor="step4-trx"
                                  className="block text-xs font-medium text-[#CBD5E1]"
                                >
                                  Transaction ID (TrxID) <span className="text-[#3B82F6]">*</span>
                                </label>
                                <input
                                  id="step4-trx"
                                  type="text"
                                  required
                                  value={trxId}
                                  onChange={(e) => {
                                    setTrxId(e.target.value);
                                    clearFieldError('trxId');
                                  }}
                                  placeholder="e.g., BKH9A4X21M"
                                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#060B16] px-3 py-2.5 font-mono text-sm uppercase text-white placeholder:font-sans placeholder:normal-case placeholder:text-[#647082] focus:border-[#3B82F6] focus:outline-none"
                                />
                                {errors.trxId && (
                                  <p className="mt-1 text-xs text-red-400">{errors.trxId}</p>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  disabled={submitting}
                                  onClick={() => void handleSwitchPaymentMethod('cod')}
                                  className="rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:text-white cursor-pointer"
                                >
                                  Switch to Cash on Delivery
                                </button>
                              </div>

                              <button
                                type="submit"
                                disabled={submitting}
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-6 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-950/40 hover:brightness-110 disabled:opacity-60 cursor-pointer"
                              >
                                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                                <span>
                                  {submitting ? 'Verifying...' : 'Verify Payment & Complete Order'}
                                </span>
                              </button>
                            </div>
                          </form>
                        ) : (
                          /* Card / Bank Invoice Flow (Zero unsafe raw card collection) */
                          <div className="space-y-5 p-5">
                            <div className="rounded-xl border border-white/10 bg-[#060B16] p-4 text-xs leading-relaxed text-[#CBD5E1] space-y-2">
                              <p className="font-semibold text-white">
                                Card / SSLCommerz &amp; Bank Invoice Created
                              </p>
                              <p>
                                Your order <span className="font-mono text-[#93C5FD]">{pendingOrder.orderId}</span>{' '}
                                is reserved. For card safety, card numbers are never entered directly
                                on this form—our dispatch desk sends a secure hosted Visa/Mastercard
                                payment link to <span className="text-white">{pendingOrder.email}</span>{' '}
                                upon confirmation, or you can switch instantly to bKash / Nagad / Cash
                                on Delivery below.
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => void handleSwitchPaymentMethod('bkash')}
                                className="rounded-lg border border-pink-400/30 bg-pink-500/10 px-3.5 py-2 text-xs font-semibold text-pink-200 hover:bg-pink-500/20 cursor-pointer"
                              >
                                Pay with bKash Now
                              </button>
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => void handleSwitchPaymentMethod('nagad')}
                                className="rounded-lg border border-orange-400/30 bg-orange-500/10 px-3.5 py-2 text-xs font-semibold text-orange-200 hover:bg-orange-500/20 cursor-pointer"
                              >
                                Pay with Nagad
                              </button>
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => void handleSwitchPaymentMethod('cod')}
                                className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
                              >
                                Switch to Cash on Delivery
                              </button>
                            </div>

                            <div className="flex justify-end border-t border-white/10 pt-4">
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmedOrder(pendingOrder);
                                  setPendingOrder(null);
                                  setCheckoutStep(5);
                                }}
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-6 py-2.5 text-xs font-semibold text-white hover:brightness-110 cursor-pointer"
                              >
                                <span>Keep Order &amp; View Invoice Receipt</span>
                                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Right 5 Columns: Persistent Rokomari-Style Checkout Summary Sidebar */}
                  <div className="lg:col-span-5">
                    <div className="sticky top-0 rounded-xl border border-white/15 bg-[#0A1120] p-5 space-y-4">
                      <h3 className="border-b border-white/10 pb-3 font-display text-sm font-semibold text-white">
                        Order Summary
                      </h3>

                      <div className="flex items-center gap-3">
                        <img
                          src={WATCH_IMAGES.heroShowcase}
                          alt="NovaWatch AI NW-01"
                          className="h-14 w-14 rounded-lg border border-white/10 object-cover"
                        />
                        <div className="min-w-0 flex-1 text-xs">
                          <p className="font-display font-semibold text-white">
                            {PRODUCT_INFO.productName} ({PRODUCT_INFO.model})
                          </p>
                          <p className="text-[#9EB0C7]">
                            {strapEdition} · {preferredMode}
                          </p>
                          <p className="mt-0.5 font-mono text-[#93C5FD]">
                            {quantity} × {formatMoney(unitPrice, currency)}
                          </p>
                        </div>
                      </div>

                      {checkoutStep >= 3 && customerName && (
                        <div className="rounded-lg border border-white/10 bg-[#060B16] p-3 text-xs space-y-1">
                          <p className="font-semibold text-[#F8FAFC]">Shipping To:</p>
                          <p className="text-[#CBD5E1]">
                            {customerName} · {phone}
                          </p>
                          <p className="text-[#94A3B8]">
                            {shippingAddress}, {city}, {division}
                          </p>
                        </div>
                      )}

                      <div className="space-y-2 border-t border-white/10 pt-3 text-xs">
                        <div className="flex justify-between text-[#B2C0D4]">
                          <span>Subtotal</span>
                          <span className="font-mono text-white">
                            {formatMoney(subtotal, currency)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[#B2C0D4]">
                          <span>Shipping ({selectedDelivery.label})</span>
                          <span className="font-mono text-white">
                            {formatMoney(shippingFee, currency)}
                          </span>
                        </div>
                        {giftWrap && (
                          <div className="flex justify-between text-emerald-300">
                            <span>Gift Wrap</span>
                            <span className="font-mono">Free</span>
                          </div>
                        )}
                        <div className="flex justify-between border-t border-white/10 pt-2.5 text-sm font-semibold text-white">
                          <span>Payable Total</span>
                          <span className="font-mono text-base text-[#93C5FD]">
                            {formatMoney(totalAmount, currency)}
                          </span>
                        </div>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-[#060B16] px-3 py-2.5 text-[11px] text-[#9EB0C7]">
                        7-day replacement guarantee · Sealed NovaTech packaging · Live courier
                        tracking
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
