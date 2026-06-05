import { Link } from 'react-router-dom';
import {
  Shield,
  KeyRound,
  Gauge,
  Globe,
  ListChecks,
  ScrollText,
  BarChart3,
  Download,
  Code2,
  ArrowRight,
  CheckCircle2,
  Lock,
  Zap,
  ShieldCheck,
} from 'lucide-react';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';

const features = [
  { icon: KeyRound, title: 'API key protected forms', desc: 'Every form gets a unique cs_live_ key. Submissions are authenticated per form.' },
  { icon: Gauge, title: 'Spam score detection', desc: 'Transparent rule-based scoring from 0–100+ with human-readable reasons.' },
  { icon: Globe, title: 'IP, email & phone tracking', desc: 'Velocity and repeat-submission detection across IPs, phones and emails.' },
  { icon: ListChecks, title: 'Blocklist & allowlist', desc: 'Block bad values and trust good ones — allowlist overrides blocklist.' },
  { icon: ScrollText, title: 'Real-time request logs', desc: 'Searchable, filterable, paginated logs with full payload inspection.' },
  { icon: BarChart3, title: 'Analytics dashboard', desc: 'Submissions per day, blocked vs allowed, and spam-score distribution.' },
  { icon: Download, title: 'CSV export', desc: 'Export filtered logs to CSV in one click for reporting and audits.' },
  { icon: Code2, title: 'Developer-friendly REST API', desc: 'A simple POST endpoint and Swagger docs. Drop it into any stack.' },
];

const steps = [
  { n: '01', title: 'Create a protected form', desc: 'Add your form in the dashboard and copy its unique API key.' },
  { n: '02', title: 'Forward submissions', desc: 'POST each form submission to /api/protect/submit with the x-api-key header.' },
  { n: '03', title: 'Get an instant verdict', desc: 'CyberShield returns ALLOWED, SUSPICIOUS or BLOCKED with a spam score and reasons.' },
];

const highlights = [
  { icon: Lock, label: 'bcrypt password hashing & JWT auth' },
  { icon: ShieldCheck, label: 'Helmet, CORS & strict input validation' },
  { icon: Zap, label: 'Rate limiting on every sensitive route' },
  { icon: CheckCircle2, label: 'Owner-scoped data access' },
];

function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-navy-900/70 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/15 ring-1 ring-brand-500/30">
            <Shield className="h-5 w-5 text-brand-400" />
          </span>
          <span className="text-lg font-bold tracking-tight text-white">
            Cyber<span className="text-brand-400">Shield</span>
          </span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Button to="/login" variant="ghost" size="sm">
            Login
          </Button>
          <Button to="/register" size="sm">
            Get Started
          </Button>
        </div>
      </div>
    </header>
  );
}

function MockDashboard() {
  return (
    <div className="card overflow-hidden p-0 shadow-glow">
      <div className="flex items-center gap-1.5 border-b border-line bg-navy-900/60 px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-red-500/70" />
        <span className="h-3 w-3 rounded-full bg-amber-500/70" />
        <span className="h-3 w-3 rounded-full bg-emerald-500/70" />
        <span className="ml-3 text-xs text-slate-500">app.cybershield.dev/dashboard</span>
      </div>
      <div className="grid grid-cols-3 gap-3 p-4">
        {[
          { label: 'Total', value: '1,204', color: 'text-brand-400' },
          { label: 'Blocked', value: '430', color: 'text-red-400' },
          { label: 'Allowed', value: '654', color: 'text-emerald-400' },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border border-line bg-navy-900/50 p-3">
            <p className="text-[11px] text-slate-500">{s.label}</p>
            <p className={`mt-1 text-xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
        <div className="col-span-3 rounded-lg border border-line bg-navy-900/50 p-3">
          <div className="flex items-end gap-1.5">
            {[40, 65, 35, 80, 55, 70, 45, 90, 60, 75, 50, 85].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-gradient-to-t from-brand-500/30 to-brand-400"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
        </div>
        <div className="col-span-3 space-y-2">
          {[
            { ip: '185.220.101.7', status: 'BLOCKED', variant: 'danger' },
            { ip: '102.45.12.9', status: 'ALLOWED', variant: 'success' },
            { ip: '5.188.10.180', status: 'SUSPICIOUS', variant: 'warning' },
          ].map((r) => (
            <div
              key={r.ip}
              className="flex items-center justify-between rounded-lg border border-line bg-navy-900/40 px-3 py-2"
            >
              <span className="font-mono text-xs text-slate-400">{r.ip}</span>
              <Badge variant={r.variant} dot>
                {r.status}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8 lg:py-24">
          <div>
            <Badge variant="brand" className="mb-5">
              <Shield className="h-3.5 w-3.5" /> Smart spam &amp; abuse protection
            </Badge>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              <span className="text-gradient">Stop spam before it reaches your inbox.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-slate-400 sm:text-lg">
              CyberShield protects web forms from spam, repeated numbers, suspicious IPs, abusive
              words, and automated attacks using API-key protection and smart scoring.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/register" size="lg" icon={ArrowRight}>
                Get Started
              </Button>
              <Button to="/login" size="lg" variant="outline">
                Login
              </Button>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Demo account: <span className="font-mono text-slate-400">demo@cybershield.dev</span> /{' '}
              <span className="font-mono text-slate-400">password123</span>
            </p>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 -z-10 rounded-3xl bg-brand-500/10 blur-3xl" />
            <MockDashboard />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white">Everything you need to fight spam</h2>
          <p className="mt-3 text-slate-400">One dashboard for protection, monitoring, and analytics.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card card-hover p-5">
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-slate-100">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-line bg-navy-800/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white">How it works</h2>
            <p className="mt-3 text-slate-400">Protect any form in three steps.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.n} className="card p-6">
                <span className="text-3xl font-extrabold text-brand-500/40">{s.n}</span>
                <h3 className="mt-3 font-semibold text-slate-100">{s.title}</h3>
                <p className="mt-1.5 text-sm text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security highlights */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="card grid gap-8 p-8 lg:grid-cols-2 lg:p-12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Security built in, not bolted on
            </h2>
            <p className="mt-3 text-slate-400">
              CyberShield follows sensible security defaults end to end — so the protection layer is
              itself hard to abuse.
            </p>
            <Button to="/register" className="mt-6" icon={ArrowRight}>
              Start protecting forms
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {highlights.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-start gap-3 rounded-lg border border-line bg-navy-900/40 p-4">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" />
                <span className="text-sm text-slate-300">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="card relative overflow-hidden p-10 text-center shadow-glow">
          <div className="absolute -inset-1 -z-10 bg-gradient-to-r from-brand-500/10 via-transparent to-blue-500/10 blur-2xl" />
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Ready to stop spam for good?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-400">
            Create your free account and protect your first form in minutes.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Button to="/register" size="lg" icon={ArrowRight}>
              Get Started
            </Button>
            <Button to="/login" size="lg" variant="outline">
              Login
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-brand-400" />
            <span>CyberShield © 2026 · MIT License</span>
          </div>
          <p>Smart spam and abuse protection for modern web forms.</p>
        </div>
      </footer>
    </div>
  );
}
