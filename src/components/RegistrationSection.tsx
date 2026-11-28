import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Download,
  Info,
  Send,
} from 'lucide-react';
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

  const validateClient = (values: FormValues): Partial<Record<keyof FormValues, string>> => {
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};

    if (values.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    const cleanDigits = values.phone.replace(/[\s\-().]/g, '');
    if (!/^\+?\d{8,15}$/.test(cleanDigits)) {
      nextErrors.phone = 'Enter a valid phone number (e.g., +88017XXXXXXXX or 8–15 digits).';
    }
    if (!values.departmentTrack) {
      nextErrors.departmentTrack = 'Please select your department or skill track.';
    }
    if (!values.dailyStruggle) {
      nextErrors.dailyStruggle = 'Please select your biggest daily productivity struggle.';
    }
    if (!values.preferredMode) {
      nextErrors.preferredMode = 'Please choose your preferred Watch AI Mode.';
    }
    if (values.purpose.trim().length < 10) {
      nextErrors.purpose = 'Please tell us how you plan to use NovaWatch AI (min 10 characters).';
    }

    return nextErrors;
  };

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
    <section id="register" className="bg-[#06070A] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left 5 Columns: Context & Integration Architecture */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-[#9CC2FF]">
              04. Student &amp; Early-Bird Registration
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Reserve your NW-01 priority batch spot.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#A3AEBE] sm:text-base">
              Register your academic track or professional workflow for the NovaWatch AI ({PRODUCT_INFO.model})
              launch batch at {PRODUCT_INFO.priceCombined}. Tell us how you will put the AI Boss to
              work.
            </p>

            <div className="mt-8 space-y-4 border-t border-white/10 pt-6">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Google Sheets &amp; n8n Integration Ready
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#94A0B2]">
                  Submissions validate against <code className="font-mono text-[#CBD2DF]">/api/registrations</code>{' '}
                  and generate a normalized flat JSON &amp; CSV schema ready for{' '}
                  <code className="font-mono text-[#CBD2DF]">N8N_WEBHOOK_URL</code> or{' '}
                  <code className="font-mono text-[#CBD2DF]">GOOGLE_SHEETS_WEBHOOK_URL</code>. When
                  no external webhook is configured, the form honestly operates in validated preview
                  mode without fabricating database persistence.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-[#0B0E14] p-4">
                <div>
                  <p className="text-[11px] font-medium text-[#8B96A8]">Launch Price</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-white tabular-nums">
                    {PRODUCT_INFO.priceCombined}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-medium text-[#8B96A8]">Model</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-white tabular-nums">
                    {PRODUCT_INFO.model} · Titanium
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right 7 Columns: Functional Form or Confirmation State */}
          <div className="rounded-2xl border border-white/10 bg-[#0B0E14] p-6 sm:p-8 lg:col-span-7">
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
                      {result.persisted
                        ? 'Early-Bird Registration Synced'
                        : 'Inquiry Validated — Webhook Preview Mode'}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#CBD2DF]">
                      {result.message}
                    </p>
                  </div>
                </div>

                {/* Honest Integration Status Summary */}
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
                      placeholder="e.g., Tanvir Hasan"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#06070A] px-3.5 py-2.5 text-sm text-white placeholder:text-[#647082] focus:border-[#2F7BFF] focus:outline-none"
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
                      placeholder="you@university.edu"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#06070A] px-3.5 py-2.5 text-sm text-white placeholder:text-[#647082] focus:border-[#2F7BFF] focus:outline-none"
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
                      placeholder="+880 1700 000000"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'phone-error' : undefined}
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#06070A] px-3.5 py-2.5 font-mono text-sm text-white placeholder:font-sans placeholder:text-[#647082] focus:border-[#2F7BFF] focus:outline-none"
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
                      aria-invalid={Boolean(errors.departmentTrack)}
                      aria-describedby={
                        errors.departmentTrack ? 'departmentTrack-error' : undefined
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#06070A] px-3.5 py-2.5 text-sm text-white focus:border-[#2F7BFF] focus:outline-none"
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
                      aria-invalid={Boolean(errors.dailyStruggle)}
                      aria-describedby={
                        errors.dailyStruggle ? 'dailyStruggle-error' : undefined
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#06070A] px-3.5 py-2.5 text-sm text-white focus:border-[#2F7BFF] focus:outline-none"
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
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#06070A] px-3.5 py-2.5 text-sm text-white focus:border-[#2F7BFF] focus:outline-none"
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
                    placeholder="Tell us how you plan to use NW-01—exam prep, thesis sprints, meeting summaries, or beating late-night scrolling."
                    aria-invalid={Boolean(errors.purpose)}
                    aria-describedby={errors.purpose ? 'purpose-error' : undefined}
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#06070A] px-3.5 py-2.5 text-sm text-white placeholder:text-[#647082] focus:border-[#2F7BFF] focus:outline-none"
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
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#2F7BFF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1E66E5] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{submitting ? 'Validating...' : 'Submit Registration'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
