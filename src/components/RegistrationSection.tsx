import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Download,
  Info,
  Send,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  DAILY_STRUGGLES,
  DEPARTMENT_TRACKS,
  PRODUCT_INFO,
} from '../data/watchData';

interface RegistrationSectionProps {
  preselectedMode?: string;
}

interface FormValues {
  fullName: string;
  email: string;
  phone: string;
  departmentTrack: string;
  dailyStruggle: string;
  preferredMode: string;
  purpose: string;
}

interface SubmissionResult {
  ok: boolean;
  persisted: boolean;
  integrationStatus: 'synced_to_webhook' | 'validated_preview_only' | 'webhook_failed';
  message: string;
  webhookPayload: Record<string, unknown>;
}

const INITIAL_FORM: FormValues = {
  fullName: '',
  email: '',
  phone: '',
  departmentTrack: '',
  dailyStruggle: '',
  preferredMode: 'Study Mode',
  purpose: '',
};

export function RegistrationSection({ preselectedMode }: RegistrationSectionProps) {
  const [form, setForm] = useState<FormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [copiedPayload, setCopiedPayload] = useState(false);

  useEffect(() => {
    if (preselectedMode) {
      setForm((prev) => ({ ...prev, preferredMode: preselectedMode }));
    }
  }, [preselectedMode]);

  const validateSingleField = (field: keyof FormValues, value: string): string | undefined => {
    switch (field) {
      case 'fullName':
        return value.trim().length < 2
          ? 'Please enter your full name (at least 2 characters).'
          : undefined;
      case 'email':
        return !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
          ? 'Please enter a valid email address.'
          : undefined;
      case 'phone': {
        const cleanDigits = value.replace(/[\s\-().]/g, '');
        return !/^\+?\d{8,15}$/.test(cleanDigits)
          ? 'Enter a valid phone number (e.g., +88017XXXXXXXX or 8–15 digits).'
          : undefined;
      }
      case 'departmentTrack':
        return !value ? 'Please select your department or skill track.' : undefined;
      case 'dailyStruggle':
        return !value ? 'Please select your biggest daily productivity struggle.' : undefined;
      case 'preferredMode':
        return !value ? 'Please choose your preferred Watch AI Mode.' : undefined;
      case 'purpose':
        return value.trim().length < 10
          ? 'Please tell us how you plan to use NovaWatch AI (min 10 characters).'
          : undefined;
    }
  };

  const validateClient = (values: FormValues): Partial<Record<keyof FormValues, string>> => {
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};
    (Object.keys(values) as Array<keyof FormValues>).forEach((key) => {
      const msg = validateSingleField(key, values[key]);
      if (msg) nextErrors[key] = msg;
    });
    return nextErrors;
  };

  const completedFieldCount = (Object.keys(form) as Array<keyof FormValues>).filter(
    (key) => !validateSingleField(key, form[key])
  ).length;

  const handleFieldChange = (field: keyof FormValues, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleFieldBlur = (field: keyof FormValues) => {
    const msg = validateSingleField(field, form[field]);
    if (msg) {
      setErrors((prev) => ({ ...prev, [field]: msg }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const validationErrors = validateClient(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const contentType = response.headers.get('content-type') || '';

      // Graceful static-host fallback (e.g. GitHub Pages without Node backend)
      if (
        response.status === 404 ||
        response.status === 405 ||
        contentType.includes('text/html')
      ) {
        const submissionId = `NW01-${Date.now().toString(36).toUpperCase()}`;
        const payload: Record<string, unknown> = {
          submissionId,
          submittedAt: new Date().toISOString(),
          product: PRODUCT_INFO.productName,
          model: PRODUCT_INFO.model,
          launchPriceUsd: PRODUCT_INFO.priceUsd,
          launchPriceBdt: PRODUCT_INFO.priceBdt,
          fullName: form.fullName.trim(),
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          departmentTrack: form.departmentTrack,
          dailyStruggle: form.dailyStruggle,
          preferredMode: form.preferredMode,
          purpose: form.purpose.trim(),
        };
        try {
          const existing = JSON.parse(
            window.localStorage.getItem('novawatch_static_registrations') || '[]'
          );
          if (Array.isArray(existing)) {
            window.localStorage.setItem(
              'novawatch_static_registrations',
              JSON.stringify([payload, ...existing])
            );
          }
        } catch {
          // Ignore storage quota errors
        }
        setResult({
          ok: true,
          persisted: false,
          integrationStatus: 'validated_preview_only',
          message:
            'Validated & saved locally on static preview. Export your JSON or CSV row anytime.',
          webhookPayload: payload,
        });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        if (data?.fieldErrors) {
          setErrors(data.fieldErrors);
        }
        setServerError(
          data?.message || 'Unable to validate registration. Please review your details.'
        );
        return;
      }

      setResult(data as SubmissionResult);
    } catch {
      setServerError(
        'Network error reaching the registration validation endpoint. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyPayload = async () => {
    if (!result?.webhookPayload) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(result.webhookPayload, null, 2));
      setCopiedPayload(true);
      window.setTimeout(() => setCopiedPayload(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleDownloadCsv = () => {
    if (!result?.webhookPayload) return;
    const keys = Object.keys(result.webhookPayload);
    const escapeCsv = (val: unknown) =>
      `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csvContent = `${keys.join(',')}\n${keys
      .map((k) => escapeCsv(result.webhookPayload[k]))
      .join(',')}\n`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `novawatch-nw01-registration-${String(
      result.webhookPayload.submissionId || 'row'
    )}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="register"
      className="relative overflow-hidden bg-gradient-to-b from-[#05080F] via-[#0A162D] to-[#060912] py-20 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/3 h-[420px] w-[520px] rounded-full bg-gradient-to-tr from-[#1E3A8A]/20 via-[#1D4ED8]/10 to-transparent blur-[140px]"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left 5 Columns: Context & Integration Architecture */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-70px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs font-medium tracking-wide text-[#93C5FD]">
              04. Student &amp; Early-Bird Registration
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#F8FAFC] sm:text-4xl">
              Reserve your NW-01 priority batch spot.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#B2C0D4] sm:text-base">
              Register your academic track or professional workflow for the NovaWatch AI ({PRODUCT_INFO.model})
              launch batch at {PRODUCT_INFO.priceCombined}. Tell us how you will put the AI Boss to
              work.
            </p>

            <div className="mt-8 space-y-4 border-t border-white/[0.08] pt-6">
              <div>
                <h3 className="text-sm font-semibold text-[#F8FAFC]">
                  Google Sheets &amp; n8n Integration Ready
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9EB0C7]">
                  Submissions validate against <code className="font-mono text-[#CBD5E1]">/api/registrations</code>{' '}
                  and generate a normalized flat JSON &amp; CSV schema ready for{' '}
                  <code className="font-mono text-[#CBD5E1]">N8N_WEBHOOK_URL</code> or{' '}
                  <code className="font-mono text-[#CBD5E1]">GOOGLE_SHEETS_WEBHOOK_URL</code>. When
                  no external webhook is configured, the form honestly operates in validated preview
                  mode without fabricating database persistence.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right 7 Columns: Functional Form or Confirmation State */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-70px' }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#0F1B33]/95 via-[#0A1224]/95 to-[#060912]/98 p-6 shadow-2xl shadow-blue-950/25 sm:p-8 lg:col-span-7"
          >
            {result ? (
              <div>
                <div className="flex items-start gap-3">
                  {result.persisted ? (
                    <CheckCircle2
                      className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <Info
                      className="mt-0.5 h-6 w-6 shrink-0 text-[#60A5FA]"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <h3 className="font-display text-xl font-semibold text-white">
                      {result.integrationStatus === 'synced_to_webhook'
                        ? 'Early-Bird Registration Synced'
                        : 'Early-Bird Registration Saved'}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#CBD2DF]">
                      {result.message}
                    </p>
                  </div>
                </div>

                {/* Registration Record Summary */}
                <div className="mt-6 rounded-xl border border-white/10 bg-[#06070A] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <span className="text-xs font-medium text-[#94A0B2]">
                      Formatted n8n / Google Sheets Webhook Payload
                    </span>
                    <span className="font-mono text-xs text-[#9CC2FF] tabular-nums">
                      ID: {String(result.webhookPayload.submissionId)}
                    </span>
                  </div>

                  <pre className="mt-3 max-h-60 overflow-auto font-mono text-xs leading-relaxed text-[#CBD2DF]">
                    {JSON.stringify(result.webhookPayload, null, 2)}
                  </pre>

                  <div className="mt-4 flex flex-wrap gap-3 border-t border-white/10 pt-4">
                    <button
                      type="button"
                      onClick={handleCopyPayload}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#111622] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-white/30 cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{copiedPayload ? 'Copied JSON' : 'Copy JSON Payload'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadCsv}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#111622] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-white/30 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download Google Sheets CSV Row</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setResult(null);
                        setForm(INITIAL_FORM);
                      }}
                      className="inline-flex min-h-[40px] items-center rounded-lg px-3 py-2 text-xs font-medium text-[#94A0B2] transition-colors hover:text-white cursor-pointer"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Completion Progress Indicator */}
                <div className="rounded-xl border border-white/10 bg-[#0A0F1A] px-4 py-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#CBD5E1]">
                      Early-Bird Inquiry Progress
                    </span>
                    <span className="font-mono text-[#93C5FD] tabular-nums">
                      {completedFieldCount} of 7 completed
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-[#38BDF8] via-[#3B82F6] to-[#6366F1] transition-[width] duration-200"
                      style={{ width: `${(completedFieldCount / 7) * 100}%` }}
                    />
                  </div>
                </div>

                {serverError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                    <span>{serverError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block text-xs font-medium text-[#CBD2DF]"
                    >
                      Full Name <span className="text-[#2F7BFF]">*</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      value={form.fullName}
                      onChange={(e) => handleFieldChange('fullName', e.target.value)}
                      onBlur={() => handleFieldBlur('fullName')}
                      placeholder="e.g., Tanvir Hasan"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B101C] px-3.5 py-2.5 text-sm text-white placeholder:text-[#647082] focus:border-[#2F7BFF] focus:outline-none"
                    />
                    {errors.fullName && (
                      <p id="fullName-error" className="mt-1 text-xs text-red-400">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Email Address */}
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-medium text-[#CBD2DF]"
                    >
                      Email Address <span className="text-[#2F7BFF]">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={form.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                      onBlur={() => handleFieldBlur('email')}
                      placeholder="you@university.edu"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B101C] px-3.5 py-2.5 text-sm text-white placeholder:text-[#647082] focus:border-[#2F7BFF] focus:outline-none"
                    />
                    {errors.email && (
                      <p id="email-error" className="mt-1 text-xs text-red-400">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-xs font-medium text-[#CBD2DF]"
                    >
                      Phone Number <span className="text-[#2F7BFF]">*</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      value={form.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      onBlur={() => handleFieldBlur('phone')}
                      placeholder="+880 1700 000000"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'phone-error' : undefined}
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B101C] px-3.5 py-2.5 font-mono text-sm text-white placeholder:font-sans placeholder:text-[#647082] focus:border-[#2F7BFF] focus:outline-none"
                    />
                    {errors.phone && (
                      <p id="phone-error" className="mt-1 text-xs text-red-400">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  {/* Department / Skill Track */}
                  <div>
                    <label
                      htmlFor="departmentTrack"
                      className="block text-xs font-medium text-[#CBD2DF]"
                    >
                      Department / Skill Track <span className="text-[#2F7BFF]">*</span>
                    </label>
                    <select
                      id="departmentTrack"
                      name="departmentTrack"
                      required
                      value={form.departmentTrack}
                      onChange={(e) => handleFieldChange('departmentTrack', e.target.value)}
                      onBlur={() => handleFieldBlur('departmentTrack')}
                      aria-invalid={Boolean(errors.departmentTrack)}
                      aria-describedby={
                        errors.departmentTrack ? 'departmentTrack-error' : undefined
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B101C] px-3.5 py-2.5 text-sm text-white focus:border-[#2F7BFF] focus:outline-none"
                    >
                      <option value="">Select your track</option>
                      {DEPARTMENT_TRACKS.map((track) => (
                        <option key={track} value={track}>
                          {track}
                        </option>
                      ))}
                    </select>
                    {errors.departmentTrack && (
                      <p id="departmentTrack-error" className="mt-1 text-xs text-red-400">
                        {errors.departmentTrack}
                      </p>
                    )}
                  </div>

                  {/* Biggest Daily Struggle */}
                  <div>
                    <label
                      htmlFor="dailyStruggle"
                      className="block text-xs font-medium text-[#CBD2DF]"
                    >
                      Biggest Daily Struggle <span className="text-[#2F7BFF]">*</span>
                    </label>
                    <select
                      id="dailyStruggle"
                      name="dailyStruggle"
                      required
                      value={form.dailyStruggle}
                      onChange={(e) => handleFieldChange('dailyStruggle', e.target.value)}
                      onBlur={() => handleFieldBlur('dailyStruggle')}
                      aria-invalid={Boolean(errors.dailyStruggle)}
                      aria-describedby={
                        errors.dailyStruggle ? 'dailyStruggle-error' : undefined
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B101C] px-3.5 py-2.5 text-sm text-white focus:border-[#2F7BFF] focus:outline-none"
                    >
                      <option value="">Select your main hurdle</option>
                      {DAILY_STRUGGLES.map((struggle) => (
                        <option key={struggle} value={struggle}>
                          {struggle}
                        </option>
                      ))}
                    </select>
                    {errors.dailyStruggle && (
                      <p id="dailyStruggle-error" className="mt-1 text-xs text-red-400">
                        {errors.dailyStruggle}
                      </p>
                    )}
                  </div>

                  {/* Preferred Watch AI Mode */}
                  <div>
                    <label
                      htmlFor="preferredMode"
                      className="block text-xs font-medium text-[#CBD2DF]"
                    >
                      Preferred Watch AI Mode <span className="text-[#2F7BFF]">*</span>
                    </label>
                    <select
                      id="preferredMode"
                      name="preferredMode"
                      required
                      value={form.preferredMode}
                      onChange={(e) => handleFieldChange('preferredMode', e.target.value)}
                      aria-invalid={Boolean(errors.preferredMode)}
                      aria-describedby={
                        errors.preferredMode ? 'preferredMode-error' : undefined
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B101C] px-3.5 py-2.5 text-sm text-white focus:border-[#2F7BFF] focus:outline-none"
                    >
                      <option value="Study Mode">Study Mode</option>
                      <option value="Office Meeting Mode">Office Meeting Mode</option>
                      <option value="Desi Mom Mode">Desi Mom Mode</option>
                    </select>
                    {errors.preferredMode && (
                      <p id="preferredMode-error" className="mt-1 text-xs text-red-400">
                        {errors.preferredMode}
                      </p>
                    )}
                  </div>
                </div>

                {/* Purpose of Using NovaWatch AI */}
                <div>
                  <label
                    htmlFor="purpose"
                    className="block text-xs font-medium text-[#CBD2DF]"
                  >
                    Purpose of Using NovaWatch AI <span className="text-[#2F7BFF]">*</span>
                  </label>
                  <textarea
                    id="purpose"
                    name="purpose"
                    rows={3}
                    required
                    value={form.purpose}
                    onChange={(e) => handleFieldChange('purpose', e.target.value)}
                    onBlur={() => handleFieldBlur('purpose')}
                    placeholder="Tell us how you plan to use NW-01—exam prep, thesis sprints, meeting summaries, or beating late-night scrolling."
                    aria-invalid={Boolean(errors.purpose)}
                    aria-describedby={errors.purpose ? 'purpose-error' : undefined}
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B101C] px-3.5 py-2.5 text-sm text-white placeholder:text-[#647082] focus:border-[#2F7BFF] focus:outline-none"
                  />
                  {errors.purpose && (
                    <p id="purpose-error" className="mt-1 text-xs text-red-400">
                      {errors.purpose}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <p className="text-xs text-[#8B96A8]">
                    No payment is collected now. Validated for NW-01 priority batch.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#4F46E5] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition-all hover:brightness-110 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{submitting ? 'Validating...' : 'Submit Registration'}</span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
