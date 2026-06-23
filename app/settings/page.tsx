'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Logo from '../components/Logo';
import Card from '../components/ui/Card';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import Footer from '../components/Footer';
import Select from '../components/ui/Select';
import Switch from '../components/ui/Switch';
import { RegistrationData, Holiday, DaySchedule } from '../types/registration';
import { Country, State, City } from 'country-state-city';

const DEFAULT_MOCK_DATA: RegistrationData = {
  credentials: {
    whatsappNumber: '+1 415 555 2678',
    agreedToTerms: true,
    agreedToPolicy: true,
    isVerified: true,
  },
  businessInfo: {
    businessName: 'Global Solutions LLC',
    businessType: 'Software & IT Services',
    country: 'United States',
    city: 'San Francisco',
    adminEmail: 'alex.jones@globalsolutions.com',
    adminFullName: 'Alex Jones',
    employeeCount: '1-5 employees',
  },
  employees: [],
  attendanceSettings: {
    enableNotifications: true,
    notificationRecipient: 'both',
    breakDuration: 60,
    daySchedules: [
      { day: 'Monday', isClosed: false, openTime: '10:00', closeTime: '18:00' },
      { day: 'Tuesday', isClosed: false, openTime: '10:00', closeTime: '18:00' },
      { day: 'Wednesday', isClosed: false, openTime: '10:00', closeTime: '18:00' },
      { day: 'Thursday', isClosed: false, openTime: '10:00', closeTime: '18:00' },
      { day: 'Friday', isClosed: false, openTime: '10:00', closeTime: '18:00' },
      { day: 'Saturday', isClosed: true, openTime: '10:00', closeTime: '18:00' },
      { day: 'Sunday', isClosed: true, openTime: '10:00', closeTime: '18:00' },
    ],
    holidays: [
      { id: 'h1', name: "New Year's Day", date: '2026-01-01' },
      { id: 'h2', name: 'Independence Day', date: '2026-08-15' },
      { id: 'h3', name: 'Christmas Day', date: '2026-12-25' },
    ],
    enableAutoLogout: true,
    autoLogoutTime: '19:30',
    fullDayMinMinutes: 450,
    shortLeaveMinMinutes: 330,
    halfDayMinMinutes: 210,
  },
};

const calculateThresholdsForShift = (openTime: string, closeTime: string) => {
  if (!openTime || !closeTime) return { fullDay: 8.0, halfDay: 4.0 };
  const [openH, openM] = openTime.split(':').map(Number);
  const [closeH, closeM] = closeTime.split(':').map(Number);

  let openMin = openH * 60 + openM;
  let closeMin = closeH * 60 + closeM;

  if (closeMin < openMin) {
    closeMin += 24 * 60; // spans past midnight
  }

  const durationHours = (closeMin - openMin) / 60;
  const fullDay = Math.max(0, durationHours - 1.0);
  const halfDay = Math.ceil(durationHours / 2);

  return { fullDay, halfDay };
};

export default function Settings() {
  const router = useRouter();
  const [data, setData] = useState<RegistrationData>(DEFAULT_MOCK_DATA);

  // Tab state
  const [activeTab, setActiveTab] = useState<'profile' | 'timings' | 'holidays'>('profile');

  // Profile Form states
  const [businessName, setBusinessName] = useState(DEFAULT_MOCK_DATA.businessInfo.businessName);
  const [businessType, setBusinessType] = useState(DEFAULT_MOCK_DATA.businessInfo.businessType);
  const [country, setCountry] = useState(DEFAULT_MOCK_DATA.businessInfo.country);
  const [countryCode, setCountryCode] = useState('US');
  const [stateName, setStateName] = useState(DEFAULT_MOCK_DATA.businessInfo.state || '');
  const [stateCode, setStateCode] = useState('');
  const [city, setCity] = useState(DEFAULT_MOCK_DATA.businessInfo.city);
  const [employeeCount, setEmployeeCount] = useState(DEFAULT_MOCK_DATA.businessInfo.employeeCount);
  const [adminFullName, setAdminFullName] = useState(DEFAULT_MOCK_DATA.businessInfo.adminFullName);
  const [adminEmail, setAdminEmail] = useState(DEFAULT_MOCK_DATA.businessInfo.adminEmail);
  const [whatsappNumber, setWhatsappNumber] = useState(DEFAULT_MOCK_DATA.credentials.whatsappNumber);

  // Attendance & Timing States
  const [enableNotifications, setEnableNotifications] = useState(DEFAULT_MOCK_DATA.attendanceSettings!.enableNotifications);
  const [notificationRecipient, setNotificationRecipient] = useState<'admin' | 'manager' | 'both'>(DEFAULT_MOCK_DATA.attendanceSettings!.notificationRecipient);
  const [breakDuration, setBreakDuration] = useState(DEFAULT_MOCK_DATA.attendanceSettings!.breakDuration);
  const [daySchedules, setDaySchedules] = useState<DaySchedule[]>(DEFAULT_MOCK_DATA.attendanceSettings!.daySchedules);
  const [holidays, setHolidays] = useState<Holiday[]>(DEFAULT_MOCK_DATA.attendanceSettings!.holidays);

  // Auto Logout & Custom Working Hour Threshold States
  const [enableAutoLogout, setEnableAutoLogout] = useState(DEFAULT_MOCK_DATA.attendanceSettings!.enableAutoLogout ?? true);
  const [autoLogoutTime, setAutoLogoutTime] = useState(DEFAULT_MOCK_DATA.attendanceSettings!.autoLogoutTime ?? '19:30');
  const [fullDayMinHours, setFullDayMinHours] = useState((DEFAULT_MOCK_DATA.attendanceSettings!.fullDayMinMinutes ?? 450) / 60);
  const [shortLeaveMinHours, setShortLeaveMinHours] = useState((DEFAULT_MOCK_DATA.attendanceSettings!.shortLeaveMinMinutes ?? 330) / 60);
  const [halfDayMinHours, setHalfDayMinHours] = useState((DEFAULT_MOCK_DATA.attendanceSettings!.halfDayMinMinutes ?? 210) / 60);

  // Add holiday states
  const [newHolidayName, setNewHolidayName] = useState('');
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [holidayError, setHolidayError] = useState('');

  // Alerts & loading
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Deletion modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletionComplete, setDeletionComplete] = useState(false);

  // Success modal state
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const calculateThresholdsForShift = (openTime: string, closeTime: string) => {
    if (!openTime || !closeTime) return { fullDay: 7.5, halfDay: 3.5 };
    const [openH, openM] = openTime.split(':').map(Number);
    const [closeH, closeM] = closeTime.split(':').map(Number);
    if (isNaN(openH) || isNaN(openM) || isNaN(closeH) || isNaN(closeM)) {
      return { fullDay: 7.5, halfDay: 3.5 };
    }
    let diffMin = (closeH * 60 + closeM) - (openH * 60 + openM);
    if (diffMin < 0) {
      diffMin += 24 * 60;
    }
    const shiftHours = diffMin / 60;
    const fullDay = Math.max(0, shiftHours - 1.0);
    const halfDay = Math.max(0, Math.ceil(shiftHours / 2));
    return { fullDay, halfDay };
  };

  // Load registration data
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = window.localStorage.getItem('oowl_registration');
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as RegistrationData;
          setData(parsed);
          setBusinessName(parsed.businessInfo.businessName || '');
          setBusinessType(parsed.businessInfo.businessType || '');
           setCountry(parsed.businessInfo.country || '');
          const cName = parsed.businessInfo.country || '';
          const foundC = Country.getAllCountries().find(c => c.name.toLowerCase() === cName.toLowerCase());
          const cCode = foundC ? foundC.isoCode : 'US';
          setCountryCode(cCode);

          const sName = parsed.businessInfo.state || '';
          setStateName(sName);
          const foundS = State.getStatesOfCountry(cCode).find(s => s.name.toLowerCase() === sName.toLowerCase());
          setStateCode(foundS ? foundS.isoCode : '');

          setCity(parsed.businessInfo.city || '');
          setEmployeeCount(parsed.businessInfo.employeeCount || '');
          setAdminFullName(parsed.businessInfo.adminFullName || '');
          setAdminEmail(parsed.businessInfo.adminEmail || '');
          setWhatsappNumber(parsed.credentials.whatsappNumber || '');

          const att = parsed.attendanceSettings || DEFAULT_MOCK_DATA.attendanceSettings!;
          setEnableNotifications(att.enableNotifications);
          setNotificationRecipient(att.notificationRecipient);
          setBreakDuration(att.breakDuration ?? 60);
          setDaySchedules(att.daySchedules || DEFAULT_MOCK_DATA.attendanceSettings!.daySchedules);
          setHolidays(att.holidays || []);

          setEnableAutoLogout(att.enableAutoLogout ?? true);
          setAutoLogoutTime(att.autoLogoutTime ?? '19:30');
          setFullDayMinHours((att.fullDayMinMinutes ?? 450) / 60);
          setShortLeaveMinHours((att.shortLeaveMinMinutes ?? 330) / 60);
          setHalfDayMinHours((att.halfDayMinMinutes ?? 210) / 60);
        } catch (e) {
          console.error(e);
          fallbackToMock();
        }
      } else {
        fallbackToMock();
      }
    }
  }, []);

  const fallbackToMock = () => {
    setData(DEFAULT_MOCK_DATA);
    setBusinessName(DEFAULT_MOCK_DATA.businessInfo.businessName);
    setBusinessType(DEFAULT_MOCK_DATA.businessInfo.businessType);
     setCountry(DEFAULT_MOCK_DATA.businessInfo.country);
    const cName = DEFAULT_MOCK_DATA.businessInfo.country;
    const foundC = Country.getAllCountries().find(c => c.name.toLowerCase() === cName.toLowerCase());
    const cCode = foundC ? foundC.isoCode : 'US';
    setCountryCode(cCode);

    const sName = DEFAULT_MOCK_DATA.businessInfo.state || '';
    setStateName(sName);
    const foundS = State.getStatesOfCountry(cCode).find(s => s.name.toLowerCase() === sName.toLowerCase());
    setStateCode(foundS ? foundS.isoCode : '');

    setCity(DEFAULT_MOCK_DATA.businessInfo.city);
    setEmployeeCount(DEFAULT_MOCK_DATA.businessInfo.employeeCount);
    setAdminFullName(DEFAULT_MOCK_DATA.businessInfo.adminFullName);
    setAdminEmail(DEFAULT_MOCK_DATA.businessInfo.adminEmail);
    setWhatsappNumber(DEFAULT_MOCK_DATA.credentials.whatsappNumber);

    const att = DEFAULT_MOCK_DATA.attendanceSettings!;
    setEnableNotifications(att.enableNotifications);
    setNotificationRecipient(att.notificationRecipient);
    setBreakDuration(att.breakDuration);
    setDaySchedules(att.daySchedules);
    setHolidays(att.holidays);

    setEnableAutoLogout(att.enableAutoLogout ?? true);
    setAutoLogoutTime(att.autoLogoutTime ?? '19:30');
    setFullDayMinHours((att.fullDayMinMinutes ?? 450) / 60);
    setShortLeaveMinHours((att.shortLeaveMinMinutes ?? 330) / 60);
    setHalfDayMinHours((att.halfDayMinMinutes ?? 210) / 60);
  };

  const validate = () => {
    const tempErrors: { [key: string]: string } = {};

    if (!businessName.trim()) {
      tempErrors.businessName = 'Business Name is required';
    } else if (businessName.trim().length < 2) {
      tempErrors.businessName = 'Business Name must be at least 2 characters';
    }

    if (!businessType.trim()) {
      tempErrors.businessType = 'Business Type is required';
    }
    if (!country.trim()) {
      tempErrors.country = 'Country is required';
    }
    const statesList = State.getStatesOfCountry(countryCode) || [];
    if (statesList.length > 0 && !stateCode) {
      tempErrors.state = 'State is required';
    }
    if (!city.trim()) {
      tempErrors.city = 'City is required';
    }

    if (!adminFullName.trim()) {
      tempErrors.adminFullName = 'Admin Full Name is required';
    }

    if (!adminEmail.trim()) {
      tempErrors.adminEmail = 'Admin Email is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(adminEmail)) {
        tempErrors.adminEmail = 'Please enter a valid email format';
      }
    }

    if (enableAutoLogout) {
      if (!autoLogoutTime || !autoLogoutTime.trim()) {
        tempErrors.autoLogoutTime = 'Auto Logout Time is required';
      } else {
        const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timeRegex.test(autoLogoutTime)) {
          tempErrors.autoLogoutTime = 'Please enter a valid 24-hour time format (HH:MM)';
        }
      }
    }

    if (isNaN(fullDayMinHours) || fullDayMinHours <= 0) {
      tempErrors.fullDayMinHours = 'Full Day Threshold must be a positive number';
    }
    if (isNaN(shortLeaveMinHours) || shortLeaveMinHours <= 0) {
      tempErrors.shortLeaveMinHours = 'Short Leave Threshold must be a positive number';
    }
    if (isNaN(halfDayMinHours) || halfDayMinHours <= 0) {
      tempErrors.halfDayMinHours = 'Half Day Threshold must be a positive number';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;

    if (!validate()) return;

    setIsSaving(true);
    setSaveSuccess(false);

    // Simulate API update call
    setTimeout(() => {
      const updatedData: RegistrationData = {
        ...data,
        businessInfo: {
          ...data.businessInfo,
          businessName,
          businessType,
          country,
          state: stateName,
          city,
          employeeCount,
          adminFullName,
          adminEmail,
        },
        credentials: {
          ...data.credentials,
          whatsappNumber,
        },
        attendanceSettings: {
          enableNotifications,
          notificationRecipient,
          breakDuration,
          daySchedules,
          holidays,
          enableAutoLogout,
          autoLogoutTime: enableAutoLogout ? autoLogoutTime : undefined,
          fullDayMinMinutes: Math.round(fullDayMinHours * 60),
          shortLeaveMinMinutes: Math.round(shortLeaveMinHours * 60),
          halfDayMinMinutes: Math.round(halfDayMinHours * 60),
        },
      };

      setData(updatedData);
      localStorage.setItem('oowl_registration', JSON.stringify(updatedData));

      // Submit settings to the backend API as per PATCH /organizations/:id requirement.
      // We sanitise/clean whatsappNumber to serve as a mock or actual organization ID.
      const orgId = whatsappNumber.replace(/[^\d]/g, '') || 'mock-id';
      fetch(`/organizations/${orgId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          enableAutoLogout,
          autoLogoutTime: enableAutoLogout ? autoLogoutTime : undefined,
          fullDayMinMinutes: Math.round(fullDayMinHours * 60),
          shortLeaveMinMinutes: Math.round(shortLeaveMinHours * 60),
          halfDayMinMinutes: Math.round(halfDayMinHours * 60),
        }),
      })
        .then((res) => {
          if (!res.ok) {
            console.warn(`Backend API responded with status ${res.status}`);
          }
        })
        .catch((err) => {
          console.warn('Backend API PATCH failed (expected in frontend-only mode):', err);
        });

      setIsSaving(false);
      setShowSuccessModal(true);
    }, 800);
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    setHolidayError('');

    if (!newHolidayName.trim()) {
      setHolidayError('Holiday Name is required');
      return;
    }
    if (!newHolidayDate) {
      setHolidayError('Holiday Date is required');
      return;
    }

    // Check duplicate date
    const exists = holidays.some((h) => h.date === newHolidayDate);
    if (exists) {
      setHolidayError('A holiday is already registered for this date');
      return;
    }

    const added: Holiday = {
      id: Math.random().toString(36).substring(2, 9),
      name: newHolidayName.trim(),
      date: newHolidayDate,
    };

    const updated = [...holidays, added].sort((a, b) => a.date.localeCompare(b.date));
    setHolidays(updated);
    setNewHolidayName('');
    setNewHolidayDate('');
  };

  const handleDeleteHoliday = (id: string) => {
    const updated = holidays.filter((h) => h.id !== id);
    setHolidays(updated);
  };

  const handleConfirmDeletion = () => {
    setIsDeleting(true);

    // Simulate sending deletion request to backend
    setTimeout(() => {
      setIsDeleting(false);
      setDeletionComplete(true);
    }, 1500);
  };

  // We no longer need a null check since data is initialized with DEFAULT_MOCK_DATA

  return (
    <div className="flex-1 flex flex-col bg-bg-app font-sans text-text-primary min-h-screen relative">

      {/* Top Header */}
      <header className="border-b border-border-theme/80 bg-bg-card/60 backdrop-blur-md h-16 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Logo className="w-8 h-8" />
          <div className="text-left">
            <h1 className="text-sm font-bold leading-none">{data.businessInfo.businessName || 'Organization'}</h1>
            <span className="hidden sm:block text-[10px] text-text-muted font-medium">oowl.in Settings Panel</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="text-xs px-3 py-1.5 bg-zinc-150 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-text-secondary rounded-lg transition-colors font-medium border border-border-theme flex items-center gap-1"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Dashboard
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 space-y-6">
        <div className="text-left">
          <h2 className="text-2xl font-bold text-text-primary">System Settings</h2>
          <p className="text-xs text-text-muted">Manage your administration profile, business identity, and data deletion rights.</p>
        </div>



        {/* Card 1: Edit Profile Settings */}
        {/* Card 1: Tabbed Settings Card */}
        <Card className="p-6 text-left" as="div">
          
          {/* Tab Selector Header */}
          <div className="flex border-b border-border-theme pb-px mb-6 gap-6 text-xs font-bold text-text-muted">
            <button
              onClick={() => setActiveTab('profile')}
              type="button"
              className={`pb-3 border-b-2 transition-all ${
                activeTab === 'profile'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent hover:text-text-primary'
              }`}
            >
              💼 Organization Profile
            </button>
            <button
              onClick={() => setActiveTab('timings')}
              type="button"
              className={`pb-3 border-b-2 transition-all ${
                activeTab === 'timings'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent hover:text-text-primary'
              }`}
            >
              🕒 Working Hours & Alerts
            </button>
            <button
              onClick={() => setActiveTab('holidays')}
              type="button"
              className={`pb-3 border-b-2 transition-all ${
                activeTab === 'holidays'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent hover:text-text-primary'
              }`}
            >
              📅 Holiday Calendar
            </button>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-6">
            
            {/* TAB 1: PROFILE & ORGANIZATION DETAILS */}
            {activeTab === 'profile' && (
              <div className="space-y-4">
                <div className="border-b border-border-theme/40 pb-2">
                  <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">Business Identity</h4>
                  <p className="text-[10px] text-text-muted">General profiles and location settings details.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    type="text"
                    label="Business Name"
                    placeholder="e.g. Acme Corporation"
                    value={businessName}
                    onChange={(e) => {
                      setBusinessName(e.target.value);
                      if (errors.businessName) setErrors((prev) => ({ ...prev, businessName: '' }));
                    }}
                    error={errors.businessName}
                    required
                  />
                  <Input
                    type="tel"
                    label="WhatsApp Admin Number (Read Only)"
                    placeholder="e.g. +14155552678"
                    value={whatsappNumber}
                    disabled
                    className="opacity-75 cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    type="text"
                    label="Business Type"
                    placeholder="e.g. Retail"
                    value={businessType}
                    onChange={(e) => {
                      setBusinessType(e.target.value);
                      if (errors.businessType) setErrors((prev) => ({ ...prev, businessType: '' }));
                    }}
                    error={errors.businessType}
                    required
                  />
                  <Select
                    label="Country"
                    value={countryCode}
                    onChange={(e) => {
                      const newCode = e.target.value;
                      setCountryCode(newCode);
                      const selectedCountryObj = Country.getAllCountries().find(c => c.isoCode === newCode);
                      setCountry(selectedCountryObj ? selectedCountryObj.name : '');
                      setStateCode('');
                      setStateName('');
                      setCity('');
                    }}
                    options={Country.getAllCountries().map(c => ({
                      value: c.isoCode,
                      label: c.name
                    }))}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {State.getStatesOfCountry(countryCode).length > 0 ? (
                    <Select
                      label="State"
                      value={stateCode}
                      onChange={(e) => {
                        const newCode = e.target.value;
                        setStateCode(newCode);
                        const selectedStateObj = State.getStatesOfCountry(countryCode).find(s => s.isoCode === newCode);
                        setStateName(selectedStateObj ? selectedStateObj.name : '');
                        setCity('');
                        if (errors.state) setErrors((prev) => ({ ...prev, state: '' }));
                      }}
                      options={[
                        { value: '', label: 'Select State' },
                        ...State.getStatesOfCountry(countryCode).map(s => ({
                          value: s.isoCode,
                          label: s.name
                        }))
                      ]}
                      error={errors.state}
                      required
                    />
                  ) : (
                    <div className="hidden md:block" />
                  )}
                  <div className="space-y-1.5 w-full">
                    <label className="block text-sm font-medium text-text-secondary dark:text-zinc-300">
                      City <span className="text-danger-500">*</span>
                    </label>
                    <input
                      list="settings-cities-list"
                      type="text"
                      placeholder={stateCode ? "e.g. San Francisco" : "e.g. Select Country & State first"}
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        if (errors.city) setErrors((prev) => ({ ...prev, city: '' }));
                      }}
                      disabled={!countryCode || (State.getStatesOfCountry(countryCode).length > 0 && !stateCode)}
                      className={`w-full px-4 py-2.5 rounded-xl border bg-bg-input dark:bg-zinc-950/30 text-text-primary dark:text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                        errors.city
                          ? 'border-danger-500 dark:border-danger-500/70 focus:ring-danger-500/20 focus:border-danger-600'
                          : 'border-border-theme dark:border-zinc-800'
                      }`}
                      required
                    />
                    <datalist id="settings-cities-list">
                      {((stateCode
                        ? City.getCitiesOfState(countryCode, stateCode)
                        : City.getCitiesOfCountry(countryCode)
                      ) || []).slice(0, 1000).map((cityItem, idx) => (
                        <option key={`${cityItem.name}-${idx}`} value={cityItem.name} />
                      ))}
                    </datalist>
                    {errors.city && (
                      <p className="text-xs text-danger-500 mt-1">{errors.city}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Employee Count"
                    value={employeeCount}
                    onChange={(e) => setEmployeeCount(e.target.value)}
                    options={[
                      { value: '1-5 employees', label: '1-5 employees' },
                      { value: '6-20 employees', label: '6-20 employees' },
                      { value: '21-100 employees', label: '21-100 employees' },
                      { value: '100+ employees', label: '100+ employees' },
                    ]}
                  />
                </div>

                <div className="border-b border-border-theme/40 pb-2 pt-2">
                  <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">Administrative Contact</h4>
                  <p className="text-[10px] text-text-muted">Primary console owner verification details.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    type="text"
                    label="Administrator Name"
                    placeholder="e.g. John Doe"
                    value={adminFullName}
                    onChange={(e) => {
                      setAdminFullName(e.target.value);
                      if (errors.adminFullName) setErrors((prev) => ({ ...prev, adminFullName: '' }));
                    }}
                    error={errors.adminFullName}
                    required
                  />
                  <Input
                    type="email"
                    label="Administrator Email"
                    placeholder="e.g. john@globalsolutions.com"
                    value={adminEmail}
                    onChange={(e) => {
                      setAdminEmail(e.target.value);
                      if (errors.adminEmail) setErrors((prev) => ({ ...prev, adminEmail: '' }));
                    }}
                    error={errors.adminEmail}
                    required
                  />
                </div>
              </div>
            )}

            {/* TAB 2: WORKING HOURS & TIMINGS */}
            {activeTab === 'timings' && (
              <div className="space-y-6">
                
                {/* Day-Wise Operating Hours Table */}
                <div className="border-b border-border-theme/40 pb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="text-left">
                    <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">Day-Wise Operating Hours</h4>
                    <p className="text-[10px] text-text-muted">Configure active shifts and hours for each day of the week. Mark days as closed to represent weekly offs.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const monday = daySchedules.find((s) => s.day === 'Monday');
                      if (monday) {
                        const updated = daySchedules.map((s) => ({
                          ...s,
                          openTime: monday.openTime,
                          closeTime: monday.closeTime,
                          isClosed: s.day === 'Monday' ? monday.isClosed : s.isClosed
                        }));
                        setDaySchedules(updated);
                        const { fullDay, halfDay } = calculateThresholdsForShift(monday.openTime, monday.closeTime);
                        setFullDayMinHours(fullDay);
                        setHalfDayMinHours(halfDay);
                      }
                    }}
                    className="text-[11px] px-3 py-1.5 bg-primary-500 hover:bg-primary-600 text-white dark:bg-primary-600 dark:hover:bg-primary-700 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 self-start sm:self-center shadow-sm"
                    title="Apply Monday's operating hours to all other days"
                  >
                    <span>⚡ Apply to All</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {daySchedules.map((schedule, idx) => (
                    <div
                      key={schedule.day}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between p-3 border rounded-xl gap-4 transition-all ${
                        schedule.isClosed
                          ? 'border-border-theme bg-zinc-50/50 dark:bg-zinc-900/10 opacity-70'
                          : 'border-border-theme bg-bg-card'
                      }`}
                    >
                      {/* Left: Day & Closed Checkbox */}
                      <div className="flex items-center gap-6 w-full sm:w-1/3 text-left">
                        <span className="text-xs font-bold text-text-primary w-20">
                          {schedule.day}
                        </span>
                        <label className="flex items-center gap-2 text-xs font-medium text-text-secondary cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={schedule.isClosed}
                            onChange={(e) => {
                              const updated = [...daySchedules];
                              updated[idx] = { ...schedule, isClosed: e.target.checked };
                              setDaySchedules(updated);
                            }}
                            className="rounded border-zinc-300 dark:border-zinc-700 text-primary-500 focus:ring-primary-500 w-4 h-4 cursor-pointer"
                          />
                          Closed
                        </label>
                      </div>

                      {/* Middle: Open & Close Time Pickers */}
                      <div className="flex items-center gap-3 w-full sm:w-2/3">
                        <div className="flex-1 text-left relative">
                          <span className="absolute left-2.5 top-[-6px] px-1 bg-bg-card text-[9px] font-medium text-text-muted z-10">Opens at</span>
                          <input
                            type="time"
                            value={schedule.openTime}
                            disabled={schedule.isClosed}
                            onChange={(e) => {
                              const updated = [...daySchedules];
                              updated[idx] = { ...schedule, openTime: e.target.value };
                              setDaySchedules(updated);
                              if (schedule.day === 'Monday') {
                                const { fullDay, halfDay } = calculateThresholdsForShift(e.target.value, schedule.closeTime);
                                setFullDayMinHours(fullDay);
                                setHalfDayMinHours(halfDay);
                              }
                            }}
                            className="w-full text-xs font-sans font-medium bg-bg-input border border-border-theme rounded-lg py-2 px-2.5 text-text-primary disabled:opacity-50 disabled:cursor-not-allowed outline-none focus:border-primary-500"
                          />
                        </div>

                        <div className="flex-1 text-left relative">
                          <span className="absolute left-2.5 top-[-6px] px-1 bg-bg-card text-[9px] font-medium text-text-muted z-10">Closes at</span>
                          <input
                            type="time"
                            value={schedule.closeTime}
                            disabled={schedule.isClosed}
                            onChange={(e) => {
                              const updated = [...daySchedules];
                              updated[idx] = { ...schedule, closeTime: e.target.value };
                              setDaySchedules(updated);
                              if (schedule.day === 'Monday') {
                                const { fullDay, halfDay } = calculateThresholdsForShift(schedule.openTime, e.target.value);
                                setFullDayMinHours(fullDay);
                                setHalfDayMinHours(halfDay);
                              }
                            }}
                            className="w-full text-xs font-sans font-medium bg-bg-input border border-border-theme rounded-lg py-2 px-2.5 text-text-primary disabled:opacity-50 disabled:cursor-not-allowed outline-none focus:border-primary-500"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Breaks & Max Break Limit */}
                <div className="border-b border-border-theme/40 pb-2 pt-2">
                  <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">Break Duration Limits</h4>
                  <p className="text-[10px] text-text-muted">Configure allowed break-time durations for tracking employee breaks.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    type="number"
                    label="Max Break Duration (minutes)"
                    placeholder="e.g. 45"
                    value={breakDuration}
                    onChange={(e) => setBreakDuration(parseInt(e.target.value) || 0)}
                    required
                  />
                </div>

                {/* WhatsApp Notification Alerts */}
                <div className="border-b border-border-theme/40 pb-2 pt-2">
                  <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">WhatsApp Notifications Routing</h4>
                  <p className="text-[10px] text-text-muted">Select alert toggles and target recipients.</p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-zinc-50 dark:bg-zinc-950/30 rounded-xl border border-border-theme">
                  <div className="space-y-1 text-left">
                    <span className="block text-xs font-bold text-text-primary">Enable Attendance WhatsApp Alerts</span>
                    <span className="block text-[10px] text-text-muted">Fires WhatsApp notifications instantly upon check-in/out.</span>
                  </div>
                  <Switch
                    checked={enableNotifications}
                    onChange={(val) => setEnableNotifications(val)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Who Receives Alerts?"
                    value={notificationRecipient}
                    onChange={(e) => setNotificationRecipient(e.target.value as any)}
                    options={[
                      { value: 'admin', label: 'Admin Only' },
                      { value: 'manager', label: 'Reporting Manager Only' },
                      { value: 'both', label: 'Both Admin & Manager' },
                    ]}
                    disabled={!enableNotifications}
                    className={!enableNotifications ? 'opacity-50 cursor-not-allowed' : ''}
                  />
                </div>

                {/* Auto Logout Settings */}
                <div className="border-b border-border-theme/40 pb-2 pt-2">
                  <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">Auto-Logout & Working Hours Thresholds</h4>
                  <p className="text-[10px] text-text-muted">Configure automatic end-of-day sign-outs and custom day-duration thresholds.</p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-zinc-50 dark:bg-zinc-950/30 rounded-xl border border-border-theme">
                  <div className="space-y-1 text-left">
                    <span className="block text-xs font-bold text-text-primary">Enable Auto Logout</span>
                    <span className="block text-[10px] text-text-muted">Automatically log out employees at a specific time.</span>
                  </div>
                  <Switch
                    checked={enableAutoLogout}
                    onChange={(val) => setEnableAutoLogout(val)}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    type="time"
                    label="Auto Logout Time"
                    placeholder="e.g. 18:00"
                    value={autoLogoutTime}
                    onChange={(e) => {
                      setAutoLogoutTime(e.target.value);
                      if (errors.autoLogoutTime) setErrors((prev) => ({ ...prev, autoLogoutTime: '' }));
                    }}
                    error={errors.autoLogoutTime}
                    disabled={!enableAutoLogout}
                    required={enableAutoLogout}
                    className={!enableAutoLogout ? 'opacity-50 cursor-not-allowed' : ''}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    type="number"
                    step="0.5"
                    min="0"
                    label="Full Day Threshold (Hours)"
                    placeholder="e.g. 8.0"
                    value={fullDayMinHours}
                    onChange={(e) => {
                      setFullDayMinHours(parseFloat(e.target.value) || 0);
                      if (errors.fullDayMinHours) setErrors((prev) => ({ ...prev, fullDayMinHours: '' }));
                    }}
                    error={errors.fullDayMinHours}
                    required
                  />
                  <Input
                    type="number"
                    step="0.5"
                    min="0"
                    label="Short Leave Threshold (Hours)"
                    placeholder="e.g. 2.0"
                    value={shortLeaveMinHours}
                    onChange={(e) => {
                      setShortLeaveMinHours(parseFloat(e.target.value) || 0);
                      if (errors.shortLeaveMinHours) setErrors((prev) => ({ ...prev, shortLeaveMinHours: '' }));
                    }}
                    error={errors.shortLeaveMinHours}
                    required
                  />
                  <Input
                    type="number"
                    step="0.5"
                    min="0"
                    label="Half Day Threshold (Hours)"
                    placeholder="e.g. 4.0"
                    value={halfDayMinHours}
                    onChange={(e) => {
                      setHalfDayMinHours(parseFloat(e.target.value) || 0);
                      if (errors.halfDayMinHours) setErrors((prev) => ({ ...prev, halfDayMinHours: '' }));
                    }}
                    error={errors.halfDayMinHours}
                    required
                  />
                </div>

              </div>
            )}

            {/* TAB 3: HOLIDAY CALENDAR */}
            {activeTab === 'holidays' && (
              <div className="space-y-5">
                <div className="border-b border-border-theme/40 pb-2">
                  <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">Official Organization Holidays</h4>
                  <p className="text-[10px] text-text-muted">Employees will not be marked absent on active holiday dates.</p>
                </div>

                {/* Add Holiday Subform */}
                <div className="p-4 bg-zinc-50 dark:bg-zinc-950/30 border border-border-theme rounded-2xl space-y-3">
                  <span className="block text-xs font-bold text-text-primary">Add Holiday Event</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 items-end">
                    <Input
                      type="text"
                      label="Holiday Name"
                      placeholder="e.g. Christmas Day"
                      value={newHolidayName}
                      onChange={(e) => setNewHolidayName(e.target.value)}
                    />
                    <Input
                      type="date"
                      label="Holiday Date"
                      placeholder="e.g. 2026-12-25"
                      value={newHolidayDate}
                      onChange={(e) => setNewHolidayDate(e.target.value)}
                      className="font-sans"
                    />
                    <Button
                      type="button"
                      onClick={handleAddHoliday}
                      variant="primary"
                      className="py-2.5 text-xs w-full"
                    >
                      Add to Calendar
                    </Button>
                  </div>

                  {holidayError && (
                    <p className="text-[10px] text-danger-500 font-bold">{holidayError}</p>
                  )}
                </div>

                {/* Holidays Table */}
                <div className="border border-border-theme rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-zinc-50 dark:bg-zinc-900/40 border-b border-border-theme text-text-muted font-bold">
                        <th className="p-3">Holiday Name</th>
                        <th className="p-3">Date</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-theme/60 text-text-secondary">
                      {holidays.map((h) => (
                        <tr key={h.id} className="hover:bg-zinc-100/30 dark:hover:bg-zinc-900/10">
                          <td className="p-3 font-semibold text-text-primary">{h.name}</td>
                          <td className="p-3 font-mono">{h.date}</td>
                          <td className="p-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteHoliday(h.id)}
                              className="text-text-muted hover:text-danger-500 p-1 rounded font-bold text-xs"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                      {holidays.length === 0 && (
                        <tr>
                          <td colSpan={3} className="p-6 text-center text-text-muted italic">
                            No holidays added. Create a holiday above to skip attendance checks.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Save Buttons Footer */}
            <div className="flex justify-end pt-4 border-t border-border-theme">
              <Button
                type="submit"
                variant="primary"
                isLoading={isSaving}
                className="px-6 py-2.5 text-xs font-bold"
              >
                Save Settings
              </Button>
            </div>
          </form>
        </Card>

        {/* Card 2: Danger Zone */}
        <Card className="p-6 text-left border-danger-200/50 dark:border-danger-950/40 bg-danger-50/5 dark:bg-danger-955/5" as="div">
          <div className="border-b border-danger-100 dark:border-danger-955 pb-3 mb-5">
            <h3 className="text-sm font-bold text-danger-600 dark:text-danger-400">Danger Zone</h3>
            <p className="text-[11px] text-text-muted">Irreversible modifications to your organization routing directory.</p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-lg">
              <h4 className="text-xs font-bold text-text-primary">Request Complete Data Deletion</h4>
              <p className="text-[11px] text-text-muted leading-relaxed">
                Send a request to permanently purge all data associated with this console profile. This deletes admin settings, passwords, employee contacts, active routing lists, and simulated history.
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => setShowDeleteModal(true)}
              className="text-danger-600 hover:text-white border-danger-300 dark:border-danger-900/60 hover:bg-danger-600 dark:hover:bg-danger-600/80 px-4 py-2 flex-shrink-0 text-xs font-bold"
            >
              Request Data Deletion
            </Button>
          </div>
        </Card>
      </main>

      {/* Footer */}
      <Footer />

      {/* Deletion Confirmation Modal Overlay */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <Card className="max-w-md w-full p-6 text-left space-y-6 shadow-2xl border-danger-200/60 dark:border-danger-900/40 relative z-50 animate-scaleUp" as="div">
            {/* Close Cross Button */}
            <button
              onClick={() => {
                if (isDeleting) return;
                setShowDeleteModal(false);
                setDeletionComplete(false);
              }}
              disabled={isDeleting}
              className={`absolute top-4 right-4 text-text-muted hover:text-text-primary focus:outline-none transition-colors ${
                isDeleting ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              }`}
              aria-label="Close modal"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {deletionComplete ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-secondary-500/10 text-secondary-500 rounded-full flex items-center justify-center mx-auto text-xl animate-bounce">
                  ✓
                </div>
                <h3 className="text-base font-bold text-text-primary">Request Submitted</h3>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Your data deletion request has been sent successfully. Our team will review your request and delete your data within 24 to 48 hours.
                </p>
                <div className="pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowDeleteModal(false);
                      setDeletionComplete(false);
                      if (typeof window !== 'undefined') {
                        window.localStorage.removeItem('oowl_registration');
                      }
                      router.push('/');
                    }}
                    className="mx-auto px-6 py-1.5 text-xs font-semibold"
                  >
                    Close
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-danger-600 dark:text-danger-400">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <h3 className="text-base font-bold">Are you absolutely sure?</h3>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    This will permanently submit a data deletion request for organization <strong>{businessName}</strong>.
                    All registered credentials, settings, and employee sheets will be cleared from our storage after review.
                  </p>
                </div>

                <div className="flex gap-3 justify-end pt-2 border-t border-border-theme">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isDeleting}
                    onClick={() => {
                      setShowDeleteModal(false);
                      setDeletionComplete(false);
                    }}
                    className="px-4 py-1.5 text-xs font-semibold"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    disabled={isDeleting}
                    isLoading={isDeleting}
                    onClick={handleConfirmDeletion}
                    className="bg-danger-600 hover:bg-danger-700 dark:bg-danger-600 dark:hover:bg-danger-700 text-white border-transparent px-4 py-1.5 text-xs font-semibold"
                  >
                    Yes, Delete Everything
                  </Button>
                </div>
              </>
            )}
          </Card>
        </div>
      )}

      {/* Settings Saved Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <Card className="max-w-md w-full p-6 text-center space-y-6 shadow-2xl relative z-50 animate-scaleUp" as="div">
            {/* Close Cross Button */}
            <button
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-text-primary focus:outline-none transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="space-y-4">
              <div className="w-12 h-12 bg-secondary-500/10 text-secondary-500 rounded-full flex items-center justify-center mx-auto text-xl animate-bounce">
                ✓
              </div>
              <h3 className="text-base font-bold text-text-primary">Settings Saved Successfully</h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Your organization settings and automatic logout rules have been successfully updated and synchronized.
              </p>
            </div>

            <div className="pt-2">
              <Button
                type="button"
                variant="primary"
                onClick={() => setShowSuccessModal(false)}
                className="mx-auto px-6 py-1.5 text-xs font-semibold"
              >
                Close
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
