import Link from 'next/link';
import Image from 'next/image';
import Logo from './components/Logo';

export default function Home() {
  return (
    <div className="flex-1 flex flex-col bg-zinc-50 font-sans dark:bg-zinc-950 transition-colors duration-300">

      {/* Navbar */}
      <header className="border-b border-zinc-200/50 dark:border-zinc-800/40 bg-white/70 dark:bg-zinc-900/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo className="w-8 h-8" />
            <span className="text-base font-bold bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 to-zinc-700 dark:from-white dark:to-zinc-300 tracking-tight">
              oowl<span className="text-emerald-500 font-semibold">.in</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-xs font-semibold text-zinc-650 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
            >
              Log In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-50 dark:hover:bg-zinc-100 text-white dark:text-zinc-950 text-xs font-semibold rounded-xl transition-all shadow-sm flex items-center gap-1"
            >
              Sign Up
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center relative overflow-hidden px-4 sm:px-6 py-20 lg:py-32">
        {/* Decorative Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full filter blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-1/3 w-[300px] h-[300px] bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full filter blur-2xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/30 rounded-full text-[11px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            <span>✨</span> Now in Free Public Trial
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-zinc-950 dark:text-white leading-[1.1]">
            Coordinate Your Team via{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500">
              WhatsApp Bots
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-zinc-655 dark:text-zinc-400 font-medium leading-relaxed">
            Register your business profile, upload your employees, and associate incoming WhatsApp messages with the correct agents instantly. Automate internal assignments and client messaging in minutes.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center pt-4">
            <Link
              href="/register"
              className="w-full sm:w-auto py-3.5 px-8 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-1.5 hover:scale-[1.02]"
            >
              Get Started for Free
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Link>

            {/* <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto py-3.5 px-6 border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-150 dark:hover:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 font-semibold text-sm rounded-xl transition-all flex items-center justify-center gap-1"
            >
              Documentation
            </a> */}
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6 mt-20 relative z-10 w-full">

          <div className="p-6 bg-white/60 dark:bg-zinc-900/40 backdrop-blur-md border border-zinc-200/60 dark:border-zinc-850 rounded-2xl shadow-sm space-y-3 hover:border-indigo-500/20 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-lg shadow-sm">
              🛡️
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              Self-Admin Setup
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Verify your WhatsApp Business Admin number instantly via OTP and set up your secure supervisor credentials.
            </p>
          </div>

          <div className="p-6 bg-white/60 dark:bg-zinc-900/40 backdrop-blur-md border border-zinc-200/60 dark:border-zinc-850 rounded-2xl shadow-sm space-y-3 hover:border-emerald-500/20 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center text-lg shadow-sm">
              👥
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors">
              Bulk Employee Import
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Register employee directories manually or upload standard CSV templates to configure active status and team hierarchies.
            </p>
          </div>

          <div className="p-6 bg-white/60 dark:bg-zinc-900/40 backdrop-blur-md border border-zinc-200/60 dark:border-zinc-850 rounded-2xl shadow-sm space-y-3 hover:border-indigo-500/20 transition-all group">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-lg shadow-sm">
              ⚡
            </div>
            <h3 className="text-base font-bold text-zinc-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              Intelligent Routing
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
              Match incoming user queries to correct employee accounts based on active numbers, roles, and supervisor links.
            </p>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-zinc-200/60 dark:border-zinc-900/60 bg-white/30 dark:bg-zinc-950 text-center text-xs text-zinc-400 dark:text-zinc-650">
        <div className="flex justify-center gap-4 mb-2">
          <Link href="/privacy-policy" className="hover:text-zinc-600 dark:hover:text-zinc-350 transition-colors">
            Privacy Policy
          </Link>
          <span className="text-zinc-300 dark:text-zinc-800">•</span>
          <Link href="/terms-and-conditions" className="hover:text-zinc-600 dark:hover:text-zinc-350 transition-colors">
            Terms & Conditions
          </Link>
        </div>
        <p>© 2026 oowl.in Bot Console. All rights reserved.</p>
      </footer>

    </div>
  );
}
