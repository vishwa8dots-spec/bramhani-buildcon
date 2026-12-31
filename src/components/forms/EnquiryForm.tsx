import { useEffect, useRef, useState, type FormEvent } from 'react';
import './enquiry-form.css';

interface Props {
  endpoint: string;
  /** Web3Forms access key (used when the endpoint is api.web3forms.com) */
  accessKey?: string;
  projectTypes: string[];
  phoneHref: string;
  phoneDisplay: string;
  /** Pre-selected project type (also read from ?type= in the URL) */
  defaultType?: string;
  /** Hidden context, e.g. the project or page the enquiry came from */
  source?: string;
  privacyHref?: string;
}

type Field = 'name' | 'phone' | 'email' | 'type' | 'location' | 'message';
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;
type Status = 'idle' | 'sending' | 'success' | 'error';

const empty: Values = { name: '', phone: '', email: '', type: '', location: '', message: '' };

/** Accepts +91 / 0 prefixes, spaces, dashes and brackets. */
export function normaliseIndianPhone(raw: string): string | null {
  const digits = raw.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
  let d = digits.replace(/^\+/, '');
  if (d.startsWith('91') && d.length === 12) d = d.slice(2);
  else if (d.startsWith('0') && d.length === 11) d = d.slice(1);
  if (/^[6-9]\d{9}$/.test(d)) return `+91${d}`; // mobile
  if (/^[1-5]\d{9}$/.test(d)) return `+91${d}`; // landline with STD code
  return null;
}

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = 'Please enter your full name.';
  if (!v.phone.trim()) e.phone = 'Please enter a phone number so we can call you back.';
  else if (!normaliseIndianPhone(v.phone)) e.phone = 'Enter a 10-digit Indian number, for example 98250 12345 or +91 98250 12345.';
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'This email address looks incomplete. Check it or leave it blank.';
  if (!v.type) e.type = 'Please choose the type of project.';
  if (v.message.length > 3000) e.message = 'Please keep your message under 3,000 characters.';
  return e;
}

const order: Field[] = ['name', 'phone', 'email', 'type', 'location', 'message'];

export default function EnquiryForm({ endpoint, accessKey = '', projectTypes, phoneHref, phoneDisplay, defaultType = '', source = '', privacyHref = '/privacy/' }: Props) {
  const [values, setValues] = useState<Values>({ ...empty, type: defaultType });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverMessage, setServerMessage] = useState('');
  const [submittedName, setSubmittedName] = useState('');
  const startedAt = useRef(Date.now());
  const sending = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  // ?type=… preselects the project type (used by service-specific CTAs)
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('type');
    if (t) {
      const match = projectTypes.find((p) => p.toLowerCase() === t.toLowerCase());
      if (match) setValues((v) => ({ ...v, type: match }));
    }
    startedAt.current = Date.now();
  }, [projectTypes]);

  const set = (f: Field, val: string) => {
    setValues((v) => {
      const next = { ...v, [f]: val };
      if (touched[f]) setErrors(validate(next));
      return next;
    });
  };
  const blur = (f: Field) => {
    setTouched((t) => ({ ...t, [f]: true }));
    setErrors(validate(values));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending.current) return; // no double submits
    const errs = validate(values);
    setErrors(errs);
    setTouched({ name: true, phone: true, email: true, type: true, location: true, message: true });
    const first = order.find((f) => errs[f]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    sending.current = true;
    setStatus('sending');
    setServerMessage('');
    const honeypot = (formRef.current?.elements.namedItem('company_website') as HTMLInputElement | null)?.value ?? '';
    const web3 = /web3forms\.com/.test(endpoint);
    const payload: Record<string, unknown> = web3
      ? {
          access_key: accessKey,
          subject: `New website enquiry: ${values.type} from ${values.name.trim()}`,
          from_name: 'Brahmani Buildcon Website',
          botcheck: honeypot ? true : '',
          Name: values.name.trim(),
          Phone: normaliseIndianPhone(values.phone),
          ...(values.email.trim() ? { email: values.email.trim() } : {}),
          'Project type': values.type,
          'Project location': values.location.trim() || 'Not given',
          Message: values.message.trim() || 'No message',
          'Sent from page': `${window.location.origin}${source || window.location.pathname}`,
        }
      : {
      name: values.name.trim(),
      phone: normaliseIndianPhone(values.phone),
      phone_as_typed: values.phone.trim(),
      email: values.email.trim(),
      project_type: values.type,
      location: values.location.trim(),
      message: values.message.trim(),
      source: source || window.location.pathname,
      company_website: honeypot,
      elapsed_ms: Date.now() - startedAt.current,
      _subject: `Website enquiry: ${values.type} — ${values.name.trim()}`,
        };

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      // Web3Forms: plain form data (no CORS preflight, which its firewall rejects). Others: JSON.
      let body: BodyInit;
      if (web3) {
        const fd = new FormData();
        Object.entries(payload).forEach(([k, v]) => fd.append(k, String(v ?? '')));
        body = fd;
      } else body = JSON.stringify(payload);
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: web3 ? { Accept: 'application/json' } : { 'Content-Type': 'application/json', Accept: 'application/json' },
        body,
        signal: controller.signal,
      });
      let data: { ok?: boolean; success?: boolean; error?: string; message?: string; errors?: unknown } = {};
      try {
        data = await res.json();
      } catch {
        /* non-JSON response */
      }
      // Only an explicit { ok: true } (PHP handler / Formspree) or { success: true } (Web3Forms) counts as delivered.
      if (!res.ok || (data.ok !== true && data.success !== true)) {
        throw new Error(data.error || data.message || (res.ok ? 'The enquiry service did not confirm delivery.' : `The server answered with status ${res.status}.`));
      }
      setSubmittedName(values.name.trim().split(' ')[0]);
      setStatus('success');
      setValues({ ...empty, type: defaultType });
      setTouched({});
      setErrors({});
    } catch (err) {
      const aborted = (err as Error).name === 'AbortError';
      setServerMessage(aborted ? 'The request took too long.' : (err as Error).message);
      setStatus('error');
    } finally {
      window.clearTimeout(timeout);
      sending.current = false;
    }
  }

  useEffect(() => {
    if (status === 'success' || status === 'error') statusRef.current?.focus();
  }, [status]);

  const err = (f: Field) => (touched[f] ? errors[f] : undefined);
  // completion meter: required fields weigh more than optional ones
  const okName = values.name.trim().length >= 2;
  const okPhone = Boolean(normaliseIndianPhone(values.phone));
  const okType = Boolean(values.type);
  const doneRequired = [okName, okPhone, okType].filter(Boolean).length;
  const doneOptional = [values.email.trim(), values.location.trim(), values.message.trim()].filter(Boolean).length;
  const progress = Math.min(1, (doneRequired * 0.25 + doneOptional * (0.25 / 3)) / 1);
  const fieldProps = (f: Field) => ({
    id: `enq-${f}`,
    name: f,
    value: values[f],
    onChange: (ev: { target: { value: string } }) => set(f, ev.target.value),
    onBlur: () => blur(f),
    'aria-invalid': err(f) ? true : undefined,
    'aria-describedby': [err(f) ? `enq-${f}-err` : '', f === 'phone' ? 'enq-phone-hint' : ''].filter(Boolean).join(' ') || undefined,
    className: 'input',
    disabled: status === 'sending',
  });
  const ErrorText = ({ f }: { f: Field }) =>
    err(f) ? (
      <p id={`enq-${f}-err`} className="field-error">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7.5v5.5M12 16.5v.01" />
        </svg>
        {err(f)}
      </p>
    ) : null;

  if (status === 'success') {
    return (
      <div className="enq-result enq-result--ok" role="status" tabIndex={-1} ref={statusRef}>
        <span className="enq-result__icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h3>Thank you{submittedName ? `, ${submittedName}` : ''}. Your enquiry has been sent.</h3>
        <p>Our team will call you back on the number you gave us. If the matter is urgent, call us now.</p>
        <div className="btn-row">
          <a className="btn btn--secondary" href={phoneHref}>
            <span>Call us</span>
          </a>
          <button type="button" className="btn btn--outline" onClick={() => setStatus('idle')}>
            <span>Send another enquiry</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} className="enq" noValidate onSubmit={onSubmit} aria-describedby="enq-required-note">
      <div className="enq__meter" aria-hidden="true">
        <div className="enq__meter-top">
          <span>{doneRequired === 3 ? 'Ready to send' : `${doneRequired} of 3 required details`}</span>
          <span>{Math.round(progress * 100)}%</span>
        </div>
        <span className="enq__meter-bar">
          <span style={{ transform: `scaleX(${progress})` }} />
        </span>
      </div>
      <p id="enq-required-note" className="enq__note">
        Fields marked <span aria-hidden="true">*</span>
        <span className="sr-only">with an asterisk</span> are required.
      </p>

      {status === 'error' && (
        <div className="enq-result enq-result--err" role="alert" tabIndex={-1} ref={statusRef}>
          <strong>Your enquiry could not be sent.</strong>
          <p>
            {serverMessage ? `${serverMessage} ` : ''}Your details are still in the form. Please try again, or call us on{' '}
            <a href={phoneHref}>{phoneDisplay}</a>.
          </p>
        </div>
      )}

      <div className="enq__grid">
        <div className="field">
          <label htmlFor="enq-name">
            Full name<span className="req" aria-hidden="true">*</span>
          </label>
          <input {...fieldProps('name')} type="text" autoComplete="name" required maxLength={120} />
          <ErrorText f="name" />
        </div>

        <div className="field">
          <label htmlFor="enq-phone">
            Phone number<span className="req" aria-hidden="true">*</span>
          </label>
          <input {...fieldProps('phone')} type="tel" inputMode="tel" autoComplete="tel" required maxLength={20} placeholder="98250 12345" />
          <p id="enq-phone-hint" className="hint">
            Indian mobile or landline. +91 is optional.
          </p>
          <ErrorText f="phone" />
        </div>

        <div className="field">
          <label htmlFor="enq-email">Email (optional)</label>
          <input {...fieldProps('email')} type="email" inputMode="email" autoComplete="email" maxLength={160} />
          <ErrorText f="email" />
        </div>

        <fieldset
          className="field enq__wide enq-chips"
          aria-invalid={err('type') ? true : undefined}
          aria-describedby={err('type') ? 'enq-type-err' : undefined}
        >
          <legend>
            Project type<span className="req" aria-hidden="true">*</span>
          </legend>
          <div className="enq-chips__list">
            {projectTypes.map((t, i) => (
              <label key={t} className={`enq-chip${values.type === t ? ' is-on' : ''}`}>
                <input
                  type="radio"
                  name="type"
                  id={i === 0 ? 'enq-type' : undefined}
                  value={t}
                  checked={values.type === t}
                  onChange={() => {
                    setTouched((tt) => ({ ...tt, type: true }));
                    set('type', t);
                  }}
                  disabled={status === 'sending'}
                  required={i === 0}
                />
                <span className="enq-chip__tick" aria-hidden="true">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                </span>
                {t}
              </label>
            ))}
          </div>
          <ErrorText f="type" />
        </fieldset>

        <div className="field enq__wide">
          <label htmlFor="enq-location">Project location (optional)</label>
          <input {...fieldProps('location')} type="text" autoComplete="address-level2" maxLength={160} placeholder="e.g. Bopal, Ahmedabad" />
          <ErrorText f="location" />
        </div>

        <div className="field enq__wide">
          <label htmlFor="enq-message">Project requirements (optional)</label>
          <textarea {...fieldProps('message')} rows={5} maxLength={3000} placeholder="Plot size, number of floors, timeline, budget range or anything else that helps us prepare." />
          <p className="enq__count" aria-hidden="true">{values.message.length} / 3000</p>
          <ErrorText f="message" />
        </div>
      </div>

      {/* Honeypot: hidden from people, often filled by bots */}
      <div className="enq__hp" aria-hidden="true">
        <label htmlFor="enq-company-website">Company website</label>
        <input id="enq-company-website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="enq__actions">
        <button type="submit" className="btn btn--primary btn--lg" disabled={status === 'sending'} data-loading={status === 'sending'} aria-describedby="enq-privacy">
          <span className="btn__spinner" aria-hidden="true" />
          <span>{status === 'sending' ? 'Sending…' : 'Send Enquiry'}</span>
        </button>
        <p id="enq-privacy" className="enq__privacy">
          We use your details only to reply to this enquiry. See our <a href={privacyHref}>privacy notice</a>.
        </p>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {status === 'sending' ? 'Sending your enquiry…' : ''}
      </p>
    </form>
  );
}
