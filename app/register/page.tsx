'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Logo from '../components/Logo';
import Footer from '../components/Footer';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import { RegistrationData } from '../types/registration';

const COUNTRIES_WITH_CODES = [
  { name: 'India', code: 'IN', dialCode: '+91', flag: '🇮🇳' },
  { name: 'United States', code: 'US', dialCode: '+1', flag: '🇺🇸' },
  { name: 'United Kingdom', code: 'GB', dialCode: '+44', flag: '🇬🇧' },
  { name: 'United Arab Emirates', code: 'AE', dialCode: '+971', flag: '🇦🇪' },
  { name: 'Brazil', code: 'BR', dialCode: '+55', flag: '🇧🇷' },
  { name: 'Germany', code: 'DE', dialCode: '+49', flag: '🇩🇪' },
  { name: 'France', code: 'FR', dialCode: '+33', flag: '🇫🇷' },
  { name: 'Singapore', code: 'SG', dialCode: '+65', flag: '🇸🇬' },
  { name: 'Australia', code: 'AU', dialCode: '+61', flag: '🇦🇺' },
  { name: 'Canada', code: 'CA', dialCode: '+1', flag: '🇨🇦' },
  { name: 'South Africa', code: 'ZA', dialCode: '+27', flag: '🇿🇦' },
  { name: 'Mexico', code: 'MX', dialCode: '+52', flag: '🇲🇽' },
  { name: 'Indonesia', code: 'ID', dialCode: '+62', flag: '🇮🇩' },
  { name: 'Saudi Arabia', code: 'SA', dialCode: '+966', flag: '🇸🇦' },
  { name: 'Nigeria', code: 'NG', dialCode: '+234', flag: '🇳🇬' },
];

export default function Register() {
  const router = useRouter();
  
  // Registration form states
  const [businessName, setBusinessName] = useState('');
  const [adminName, setAdminName] = useState('');
  const [dialCode, setDialCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [agreedPolicy, setAgreedPolicy] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // OTP Countdown timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOtpSent && countdown > 0 && !isVerified) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [isOtpSent, countdown, isVerified]);

  // Handle OTP digit changes
  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otpCode];
    newOtp[index] = value.substring(value.length - 1);
    setOtpCode(newOtp);
    setOtpError('');

    // Focus next input if value entered
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  // Handle backspace in OTP input
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpCode[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const getCountryName = (code: string) => {
    const found = COUNTRIES_WITH_CODES.find((c) => c.dialCode === code);
    return found ? found.name : 'India';
  };

  const validatePhone = (num: string) => {
    const phoneRegex = /^\+?[1-9]\d{7,14}$/;
    return phoneRegex.test(num.replace(/[\s-]/g, ''));
  };

  const handleSendOtp = () => {
    if (!phoneNumber) {
      setErrors({ phone: 'WhatsApp number is required' });
      return;
    }
    const fullPhone = `${dialCode}${phoneNumber}`;
    if (!validatePhone(fullPhone)) {
      setErrors({ phone: 'Please enter a valid WhatsApp number (e.g. 9876543210)' });
      return;
    }
    setErrors({});
    setIsVerifying(true);
    // Simulate sending OTP
    setTimeout(() => {
      setIsVerifying(false);
      setIsOtpSent(true);
      setCountdown(60);
      console.log('Simulated verification code: 123456');
    }, 1200);
  };

  const handleVerifyOtp = () => {
    const enteredCode = otpCode.join('');
    if (enteredCode.length < 6) {
      setOtpError('Please enter the full 6-digit verification code.');
      return;
    }

    setIsVerifying(true);
    // Simulate API verification (correct code is 123456)
    setTimeout(() => {
      setIsVerifying(false);
      if (enteredCode === '123456') {
        setIsVerified(true);
        setOtpError('');
      } else {
        setOtpError('Invalid code. Enter 123456 for testing.');
      }
    }, 1000);
  };

  const handleResendOtp = () => {
    setOtpCode(['', '', '', '', '', '']);
    setCountdown(60);
    setOtpError('');
    handleSendOtp();
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};

    if (!businessName.trim()) {
      newErrors.businessName = 'Business Name is required.';
    }

    if (!adminName.trim()) {
      newErrors.adminName = 'Admin Name is required.';
    }

    if (!isVerified) {
      newErrors.otp = 'Please verify your WhatsApp number first.';
    }

    if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters long.';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!agreedTerms) {
      newErrors.agreedTerms = 'You must agree to the Terms of Service.';
    }

    if (!agreedPolicy) {
      newErrors.agreedPolicy = 'You must agree to the WhatsApp Business Policy.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    setTimeout(() => {
      const fullPhone = `${dialCode}${phoneNumber}`;
      const regData: RegistrationData = {
        credentials: {
          whatsappNumber: fullPhone,
          password,
          agreedToTerms: agreedTerms,
          agreedToPolicy: agreedPolicy,
          isVerified: true,
        },
        businessInfo: {
          businessName,
          businessType: '',
          country: getCountryName(dialCode),
          city: '',
          adminEmail: '',
          adminFullName: adminName,
          employeeCount: '',
        },
        employees: [],
      };

      if (typeof window !== 'undefined') {
        window.localStorage.setItem('oowl_registration', JSON.stringify(regData));
      }
      setIsSubmitting(false);
      router.push('/dashboard?registered=true');
    }, 1000);
  };

  const isFormValid =
    isVerified &&
    businessName.trim().length > 0 &&
    adminName.trim().length > 0 &&
    password.length >= 8 &&
    password === confirmPassword &&
    agreedTerms &&
    agreedPolicy;

  return (
    <div className="flex-1 flex flex-col bg-bg-app font-sans transition-colors duration-300 min-h-screen">
      
      {/* Header */}
      <header className="border-b border-border-theme/50 bg-bg-card/75 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Logo className="w-8 h-8" />
            <span className="text-base font-bold bg-clip-text text-transparent bg-gradient-to-r from-text-primary to-text-secondary tracking-tight">
              oowl<span className="text-secondary-500 font-semibold">.in</span>
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-xs font-semibold text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 transition-colors"
            >
              Log In
            </Link>
            <Link
              href="/"
              className="text-xs font-semibold text-text-muted hover:text-text-primary transition-colors flex items-center gap-1"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Exit</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Form Section */}
      <main className="flex-1 flex flex-col items-center justify-start py-12 px-4 sm:px-6">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-extrabold tracking-tight text-text-primary dark:text-white">
              Create an Account
            </h2>
            <p className="text-sm text-text-secondary dark:text-zinc-400">
              Verify your WhatsApp Business Admin number and set up your organization profile.
            </p>
          </div>

          <Card className="p-6 space-y-6" as="div">
            <div className="space-y-4 text-left">
              {/* Business Name Field */}
              <Input
                type="text"
                label="Business Name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Acme Corporation"
                error={errors.businessName}
                required
                disabled={isSubmitting}
              />

              {/* Admin Name Field */}
              <Input
                type="text"
                label="Administrator Name"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                placeholder="e.g. John Doe"
                error={errors.adminName}
                required
                disabled={isSubmitting}
              />

              {/* Labels row to prevent layout shifting on error */}
              <div className="flex gap-2 w-full text-left">
                <label className="block text-sm font-medium text-text-secondary dark:text-zinc-300 w-[25%] min-w-[95px] flex-shrink-0">
                  Country Code
                </label>
                <label className="block text-sm font-medium text-text-secondary dark:text-zinc-300 flex-1">
                  WhatsApp Number <span className="text-danger-500">*</span>
                </label>
                {/* Spacer matching the width of Verify / Change buttons */}
                <div className="hidden sm:block w-[80px] flex-shrink-0"></div>
              </div>

              {/* Country Picker and Phone Input Row */}
              <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-start w-full">
                <div className="flex gap-2 items-start flex-1">
                  <Select
                    value={dialCode}
                    onChange={(e) => {
                      setDialCode(e.target.value);
                      if (isVerified) {
                        setIsVerified(false);
                      }
                    }}
                    options={COUNTRIES_WITH_CODES.map((c) => ({
                      value: c.dialCode,
                      label: `${c.code} (${c.dialCode})`,
                    }))}
                    containerClassName="w-[30%] min-w-[95px] flex-shrink-0"
                    disabled={isSubmitting || isVerified}
                  />

                  <Input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => {
                      const val = e.target.value;
                      const cleaned = val.replace(/[^\d]/g, '');
                      const sanitized = cleaned.startsWith('0') ? cleaned.substring(1) : cleaned;
                      setPhoneNumber(sanitized);
                      if (isVerified) {
                        setIsVerified(false);
                      }
                    }}
                    placeholder="e.g. 9876543210"
                    error={errors.phone}
                    required
                    disabled={(isOtpSent && !isVerified) || isSubmitting || isVerified}
                    containerClassName="flex-1"
                    rightElement={
                      isVerified && (
                        <div className="flex items-center gap-1 text-secondary-600 dark:text-secondary-400 text-xs font-semibold pr-2">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                          Verified
                        </div>
                      )
                    }
                  />
                </div>

                {/* Verify Action Button */}
                {!isVerified && !isOtpSent && (
                  <Button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isVerifying || isSubmitting}
                    variant="primary"
                    className="h-[42px] flex-shrink-0 w-full sm:w-[80px]"
                    isLoading={isVerifying}
                  >
                    Verify
                  </Button>
                )}

                {!isVerified && isOtpSent && (
                  <Button
                    type="button"
                    onClick={() => {
                      setIsOtpSent(false);
                    }}
                    variant="outline"
                    className="h-[42px] flex-shrink-0 w-full sm:w-[80px]"
                    disabled={isSubmitting}
                  >
                    Change
                  </Button>
                )}
              </div>
            </div>

            {/* Verification OTP Panel */}
            {!isVerified && isOtpSent && (
              <div className="p-4 bg-primary-50/50 dark:bg-primary-950/20 border border-primary-100 dark:border-primary-950/50 rounded-xl space-y-4 animate-fadeIn text-left">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-primary-900 dark:text-primary-300 uppercase tracking-wider">
                    Enter Verification Code
                  </label>
                  <p className="text-xs text-text-muted dark:text-zinc-400">
                    We sent a 6-digit WhatsApp code to <span className="font-semibold">{dialCode} {phoneNumber}</span>.
                  </p>
                </div>

                <div className="flex gap-1 sm:gap-2 justify-between">
                  {otpCode.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpRefs.current[idx] = el;
                      }}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="w-10 h-10 sm:w-12 sm:h-12 text-center text-base sm:text-lg font-bold border border-border-theme dark:border-zinc-800 bg-bg-card dark:bg-zinc-950 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 transition-all text-text-primary dark:text-white"
                      disabled={isSubmitting}
                    />
                  ))}
                </div>

                <div className="flex justify-between items-center text-xs">
                  {countdown > 0 ? (
                    <span className="text-text-muted dark:text-zinc-400">
                      Resend OTP in <span className="font-semibold text-primary-600 dark:text-primary-400">{countdown}s</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      className="font-semibold text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 underline"
                      disabled={isSubmitting}
                    >
                      Resend Code
                    </button>
                  )}

                  <Button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={otpCode.some((d) => d === '') || isSubmitting}
                    size="sm"
                    variant="primary"
                    isLoading={isVerifying}
                  >
                    Verify Code
                  </Button>
                </div>

                <p className="text-xs text-text-muted dark:text-zinc-500 italic">
                  💡 Testing Tip: Enter <span className="font-mono font-bold text-text-secondary dark:text-zinc-300">123456</span> to pass.
                </p>

                {otpError && <Alert variant="danger">{otpError}</Alert>}
              </div>
            )}

            {/* Password Setup and Terms (visible only when number is verified) */}
            {isVerified && (
              <form onSubmit={handleFormSubmit} className="space-y-4 animate-slideDown text-left">
                <Input
                  type="password"
                  label="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="e.g. ••••••••"
                  error={errors.password}
                  required
                  disabled={isSubmitting}
                />

                <Input
                  type="password"
                  label="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="e.g. ••••••••"
                  error={errors.confirmPassword}
                  required
                  disabled={isSubmitting}
                />

                {confirmPassword && (
                  <div className="text-xs font-semibold mt-[-8px] mb-2 animate-fadeIn">
                    {password === confirmPassword ? (
                      <span className="text-secondary-600 dark:text-secondary-400 flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        Passwords match
                      </span>
                    ) : (
                      <span className="text-danger-500 flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Passwords do not match
                      </span>
                    )}
                  </div>
                )}

                {/* Terms and Policy checkboxes */}
                <div className="space-y-3 pt-2">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-zinc-300 text-primary-600 focus:ring-primary-500 dark:border-zinc-800 dark:bg-zinc-950"
                      disabled={isSubmitting}
                    />
                    <span className="text-xs text-text-secondary dark:text-zinc-400 group-hover:text-text-primary dark:group-hover:text-zinc-200 transition-colors">
                      I agree to the{' '}
                      <Link href="/terms-and-conditions" target="_blank" className="text-primary-600 dark:text-primary-400 hover:underline font-semibold">
                        Terms of Service
                      </Link>{' '}
                      and agree to receive account notifications.
                    </span>
                  </label>
                  {errors.agreedTerms && <p className="text-xs text-danger-500">{errors.agreedTerms}</p>}

                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={agreedPolicy}
                      onChange={(e) => setAgreedPolicy(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-zinc-300 text-primary-600 focus:ring-primary-500 dark:border-zinc-800 dark:bg-zinc-950"
                      disabled={isSubmitting}
                    />
                    <span className="text-xs text-text-secondary dark:text-zinc-400 group-hover:text-text-primary dark:group-hover:text-zinc-200 transition-colors">
                      I agree to the{' '}
                      <Link href="/privacy-policy" target="_blank" className="text-primary-600 dark:text-primary-400 hover:underline font-semibold">
                        Privacy Policy
                      </Link>{' '}
                      and certify compliant bot usage.
                    </span>
                  </label>
                  {errors.agreedPolicy && <p className="text-xs text-danger-500">{errors.agreedPolicy}</p>}
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={!isFormValid || isSubmitting}
                  variant="primary"
                  className="w-full mt-4"
                  isLoading={isSubmitting}
                  rightIcon={
                    !isSubmitting && (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    )
                  }
                >
                  Create Organization
                </Button>
              </form>
            )}
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
