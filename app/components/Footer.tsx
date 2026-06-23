import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="py-6 border-t border-border-theme/20 dark:border-zinc-900/60 bg-white/30 dark:bg-zinc-950 text-center text-xs text-text-muted">
      <div className="flex justify-center gap-4 mb-2">
        <Link href="/privacy-policy" className="hover:text-text-primary transition-colors">
          Privacy Policy
        </Link>
        <span className="text-border-theme/40 dark:text-zinc-800">•</span>
        <Link href="/terms-and-conditions" className="hover:text-text-primary transition-colors">
          Terms & Conditions
        </Link>
      </div>
      <p>© 2026 oowl.in Bot Console. All rights reserved.</p>
    </footer>
  );
}
