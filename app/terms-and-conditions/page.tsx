import React from 'react';
import Link from 'next/link';
import Logo from '../components/Logo';

export default function TermsAndConditions() {
  return (
    <div className="flex-1 flex flex-col bg-bg-app font-sans text-text-primary min-h-screen">
      {/* Top Header */}
      <header className="border-b border-border-theme/80 bg-bg-card/60 backdrop-blur-md h-16 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Logo className="w-8 h-8" />
          <div className="text-left">
            <span className="text-sm font-bold leading-none block">oowl.in</span>
            <span className="text-[10px] text-text-muted font-medium">Terms of Service</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="text-xs px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-text-secondary rounded-lg transition-colors font-medium border border-border-theme"
          >
            Back to Home
          </Link>
        </div>
      </header>

      {/* Content Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-12 sm:px-6">
        <div className="space-y-8 text-left">
          {/* Header Section */}
          <div className="space-y-3 pb-6 border-b border-border-theme">
            <h1 className="text-3xl font-extrabold tracking-tight text-text-primary">Terms and Conditions</h1>
            <p className="text-sm text-text-muted">Last updated: June 13, 2026</p>
          </div>

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-text-primary">1. Agreement to Terms</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              By accessing or using the <strong>oowl.in</strong> Bot Console (the &quot;Service&quot;), you agree to be bound by these Terms and Conditions. If you do not agree to these terms, you are prohibited from utilizing the Service. These terms apply to all administrators, corporate organizations, and team members who access this console.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-text-primary">2. Service Account Registration & Verification</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              To activate your organization routing profile, you must:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm text-text-secondary">
              <li>Register an administrative account using a valid WhatsApp Business Admin phone number.</li>
              <li>Complete the OTP (One-Time Password) number verification step.</li>
              <li>Provide accurate, complete, and updated information regarding your business entity.</li>
              <li>Maintain the confidentiality of your admin login passwords and restrict unauthorized console access.</li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-text-primary">3. Mandatory Employee Consent</h2>
            <p className="text-sm text-text-secondary dark:text-zinc-300 leading-relaxed font-semibold">
              Crucial requirement for directory uploads:
            </p>
            <p className="text-sm text-text-secondary leading-relaxed">
              You certify and guarantee that all employees and agents registered in your console directory have given explicit, active consent to have their WhatsApp numbers configured for routing and to receive automated messaging assignments. oowl.in disclaims all responsibility for directory uploads made without proper employee consent.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-text-primary">4. WhatsApp Policy and Acceptable Use</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              You must comply with Meta&apos;s WhatsApp Business Policy, developer standards, and regional telecommunications spam laws. You agree not to use oowl.in to:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm text-text-secondary">
              <li>Transmit unsolicited promotional or spam messages to consumers.</li>
              <li>Configure numbers of users who have requested opt-outs.</li>
              <li>Bypass or attempt to exploit message routing constraints.</li>
            </ul>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-text-primary">5. Termination & Data Deletion</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              We reserve the right to suspend or terminate your account if any Terms are breached. You may terminate your association with us at any time by requesting deletion of your organization records.
            </p>
            <p className="text-sm text-text-secondary leading-relaxed">
              For complete details on request processing, please refer to Section 4 of our <Link href="/privacy-policy" className="text-primary-500 font-semibold hover:underline">Privacy Policy</Link>.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-text-primary">6. Limitation of Liability</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              The Service is provided &quot;as is&quot; and &quot;as available&quot;. oowl.in shall not be liable for any indirect, incidental, special, or consequential damages resulting from the use or inability to use the message router simulation, API timeouts, or Meta-side system suspensions.
            </p>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-border-theme bg-bg-card/40 text-center text-xs text-text-muted">
        <p>© 2026 oowl.in Bot Console. All rights reserved.</p>
      </footer>
    </div>
  );
}
