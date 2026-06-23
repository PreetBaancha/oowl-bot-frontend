import React from 'react';
import Link from 'next/link';
import Logo from '../components/Logo';

export default function PrivacyPolicy() {
  return (
    <div className="flex-1 flex flex-col bg-bg-app font-sans text-text-primary min-h-screen">
      {/* Top Header */}
      <header className="border-b border-border-theme/80 bg-bg-card/60 backdrop-blur-md h-16 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Logo className="w-8 h-8" />
          <div className="text-left">
            <span className="text-sm font-bold leading-none block">oowl.in</span>
            <span className="text-[10px] text-text-muted font-medium">Privacy Policy</span>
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
            <h1 className="text-3xl font-extrabold tracking-tight text-text-primary">Privacy Policy</h1>
            <p className="text-sm text-text-muted">Last updated: June 13, 2026</p>
          </div>

          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-text-primary">1. Overview and Scope</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              Welcome to <strong>oowl.in</strong>. We are committed to protecting the privacy of your organization, administrators, and employees. This Privacy Policy details how we collect, store, process, and handle information when you register and use our WhatsApp Bot Console and routing simulator.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-text-primary">2. Information We Collect</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              To provide our WhatsApp Bot Router service, we collect and store:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm text-text-secondary">
              <li>
                <strong>Admin Credentials:</strong> WhatsApp Admin Number, passwords (securely hashed), and policy consent records.
              </li>
              <li>
                <strong>Business Profile:</strong> Business name, business type, country, city, supervisor email, and supervisor full name.
              </li>
              <li>
                <strong>Employee Directory Details:</strong> Names, WhatsApp phone numbers, corporate roles, internal department alignments, employment types, and active bot configuration statuses.
              </li>
              <li>
                <strong>Simulator & Messaging Logs:</strong> Simulated incoming/outgoing client inquiries and matching routing event logs to validate routing flow setup.
              </li>
            </ul>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-text-primary">3. How We Use Your Data</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              We process data solely for standard core services, including:
            </p>
            <ul className="list-disc pl-5 space-y-2 text-sm text-text-secondary">
              <li>Configuring and running intelligent routing maps between incoming client WhatsApp numbers and assigned team representatives.</li>
              <li>Providing a live, interactive simulator interface for supervisors to test routing rules.</li>
              <li>Ensuring account security and admin authentication.</li>
              <li>Adhering to compliance protocols set by the Meta WhatsApp Business Developer Platform.</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-text-primary">4. Data Deletion and User Rights</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              We respect your data control. You have the right to request the complete deletion of all records associated with your organization at any time.
            </p>
            <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 rounded-xl space-y-2">
              <h3 className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                Self-Service Data Deletion
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Log into your dashboard, click on <strong>Edit Settings</strong> in the top header, scroll down to the **Danger Zone**, and select <strong>Request Data Deletion</strong>. After a simple security verification, all your organization settings, registered employees, and local data caches will be deleted immediately.
              </p>
            </div>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-text-primary">5. Compliance and Third Parties</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              Our bot routing is built to integrate with the official Meta WhatsApp Business API. Users of oowl.in must certify that all registered employees have explicitly consented to have their numbers included in the routing directory in compliance with regional telecommunication laws and Meta Terms of Service.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-text-primary">6. Contact and Support</h2>
            <p className="text-sm text-text-secondary leading-relaxed">
              If you have any questions about this Privacy Policy, your data handling rights, or developer security, please reach out to us at <a href="mailto:support@oowl.in" className="text-primary-500 font-medium hover:underline">support@oowl.in</a>.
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
