'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { RegistrationData, Employee, DaySchedule } from '../types/registration';
import Logo from '../components/Logo';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Switch from '../components/ui/Switch';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Alert from '../components/ui/Alert';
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
  employees: [
    {
      id: 'emp1',
      fullName: 'Sarah Connor',
      whatsappNumber: '+14159876543',
      role: 'Support Manager',
      department: 'Customer Service',
      employeeId: 'GS-001',
      email: 'sarah.c@globalsolutions.com',
      joiningDate: '2026-01-10',
      employmentType: 'Full-time',
      isActive: true,
      appRole: 'Manager',
    },
    {
      id: 'emp2',
      fullName: 'John Miller',
      whatsappNumber: '+14152223344',
      role: 'Sales Representative',
      department: 'Sales',
      employeeId: 'GS-002',
      email: 'john.m@globalsolutions.com',
      joiningDate: '2026-03-15',
      employmentType: 'Full-time',
      isActive: true,
      appRole: 'Employee',
    },
  ],
};



const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Intern'] as const;

interface ChatMessage {
  id: string;
  sender: 'client' | 'bot' | 'agent';
  senderName: string;
  content: string;
  time: string;
}

const MOCK_AGENT_CONVERSATIONS: { [key: string]: ChatMessage[] } = {
  emp1: [
    { id: 'c1', sender: 'client', senderName: 'Client (Alice)', content: 'Hi, I need help with my account billing. I was charged twice this month.', time: '11:15 AM' },
    { id: 'b1', sender: 'bot', senderName: 'oowl.in Bot Router', content: '📥 Inbound query matched: Billing & Payments. Assigning supervisor Sarah Connor...', time: '11:15 AM' },
    { id: 'a1', sender: 'agent', senderName: 'Sarah Connor', content: 'Hello Alice, I see your double payment. Let me reverse the duplicate transaction immediately.', time: '11:16 AM' },
    { id: 'c2', sender: 'client', senderName: 'Client (Alice)', content: 'Thank you! When will I see the refund in my account?', time: '11:18 AM' },
    { id: 'a2', sender: 'agent', senderName: 'Sarah Connor', content: 'It should reflect in your banking statement in 2-3 business days. I have emailed you the receipt.', time: '11:19 AM' },
  ],
  emp2: [
    { id: 'c1', sender: 'client', senderName: 'Client (Robert)', content: 'Hello, what are your pricing plans for the enterprise chatbot option?', time: '10:45 AM' },
    { id: 'b1', sender: 'bot', senderName: 'oowl.in Bot Router', content: '📥 Inbound query matched: Sales & Upgrades. Routing to active rep John Miller...', time: '10:45 AM' },
    { id: 'a1', sender: 'agent', senderName: 'John Miller', content: 'Hey Robert! Our Enterprise plan starts at $199/month, including custom integrations and bulk imports.', time: '10:47 AM' },
    { id: 'c2', sender: 'client', senderName: 'Client (Robert)', content: 'Great, can we upload up to 200 employees?', time: '10:48 AM' },
    { id: 'a2', sender: 'agent', senderName: 'John Miller', content: 'Yes! The Enterprise plan has no limit on employee channels. Would you like a demo link?', time: '10:50 AM' },
  ],
};

const getConversationForEmployee = (emp: Employee) => {
  if (MOCK_AGENT_CONVERSATIONS[emp.id]) {
    return MOCK_AGENT_CONVERSATIONS[emp.id];
  }
  return [
    { id: 'c1', sender: 'client', senderName: 'Client Inquiry', content: `Hello, is this the channel for ${emp.department || 'general queries'}?`, time: 'Yesterday' },
    { id: 'b1', sender: 'bot', senderName: 'oowl.in Bot Router', content: `📥 Routing query to assigned agent: ${emp.fullName}...`, time: 'Yesterday' },
    { id: 'a1', sender: 'agent', senderName: emp.fullName, content: `Hello! Yes, I am ${emp.fullName} (${emp.role}). How can I assist you today?`, time: 'Yesterday' },
  ];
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

export default function Dashboard() {
  const [data, setData] = useState<RegistrationData>(DEFAULT_MOCK_DATA);
  const [employees, setEmployees] = useState<Employee[]>(DEFAULT_MOCK_DATA.employees);
  const [successAlert, setSuccessAlert] = useState<string | null>(null);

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

  const isProfileIncomplete = !data?.businessInfo?.businessType ||
    !data?.businessInfo?.city ||
    !data?.businessInfo?.adminEmail ||
    !data?.businessInfo?.employeeCount;

  // Dynamic mock attendance log generation
  const getAttendanceLogs = () => {
    if (!data) return [];
    const activeEmployees = employees.length > 0 ? employees : DEFAULT_MOCK_DATA.employees;

    const baseDates = [
      new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      new Date(Date.now() - 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    ];

    const logs: Array<{
      id: string;
      fullName: string;
      role: string;
      date: string;
      checkIn: string;
      checkOut: string;
      duration: string;
      status: 'Present' | 'Late' | 'Half Day' | 'Short Leave' | 'Absent';
    }> = [];

    activeEmployees.forEach((emp, index) => {
      // Record 1 (Today)
      logs.push({
        id: `att-today-${emp.id}`,
        fullName: emp.fullName,
        role: emp.role,
        date: baseDates[0],
        checkIn: index % 2 === 0 ? '09:54 AM' : '10:15 AM',
        checkOut: '06:00 PM',
        duration: index % 2 === 0 ? '8h 6m' : '7h 45m',
        status: index % 2 === 0 ? 'Present' : 'Late',
      });

      // Record 2 (Yesterday)
      logs.push({
        id: `att-yesterday-${emp.id}`,
        fullName: emp.fullName,
        role: emp.role,
        date: baseDates[1],
        checkIn: '10:02 AM',
        checkOut: index % 2 === 0 ? '05:30 PM' : '06:05 PM',
        duration: index % 2 === 0 ? '7h 28m' : '8h 3m',
        status: index % 2 === 0 ? 'Short Leave' : 'Present',
      });
    });

    return logs;
  };

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [selectedMonitorEmployee, setSelectedMonitorEmployee] = useState<Employee | null>(null);

  const [newEmp, setNewEmp] = useState<Omit<Employee, 'id'>>({
    fullName: '',
    whatsappNumber: '',
    role: '',
    department: '',
    employeeId: '',
    email: '',
    joiningDate: '',
    employmentType: 'Full-time',
    reportingManager: '',
    isActive: true,
    appRole: 'Employee',
  });

  const [addFormErrors, setAddFormErrors] = useState<{ [key: string]: string }>({});
  const [editErrors, setEditErrors] = useState<{ [key: string]: string }>({});

  const [addEmployeeTab, setAddEmployeeTab] = useState<'manual' | 'bulk'>('manual');
  const [bulkError, setBulkError] = useState('');
  const [bulkSuccess, setBulkSuccess] = useState('');
  const [csvValidationLogs, setCsvValidationLogs] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Onboarding Wizard States
  const [onboardStep, setOnboardStep] = useState(1);
  const [onboardBusinessName, setOnboardBusinessName] = useState('');
  const [onboardAdminFullName, setOnboardAdminFullName] = useState('');
  const [onboardCountryCode, setOnboardCountryCode] = useState('IN');
  const [onboardStateCode, setOnboardStateCode] = useState('');
  const [onboardBusinessType, setOnboardBusinessType] = useState('');
  const [onboardCity, setOnboardCity] = useState('');
  const [onboardEmployeeCount, setOnboardEmployeeCount] = useState('1-5 employees');
  const [onboardAdminEmail, setOnboardAdminEmail] = useState('');
  const [onboardEmployees, setOnboardEmployees] = useState<Employee[]>([]);
  const [onboardDaySchedules, setOnboardDaySchedules] = useState<DaySchedule[]>([
    { day: 'Monday', isClosed: false, openTime: '10:00', closeTime: '18:00' },
    { day: 'Tuesday', isClosed: false, openTime: '10:00', closeTime: '18:00' },
    { day: 'Wednesday', isClosed: false, openTime: '10:00', closeTime: '18:00' },
    { day: 'Thursday', isClosed: false, openTime: '10:00', closeTime: '18:00' },
    { day: 'Friday', isClosed: false, openTime: '10:00', closeTime: '18:00' },
    { day: 'Saturday', isClosed: true, openTime: '10:00', closeTime: '18:00' },
    { day: 'Sunday', isClosed: true, openTime: '10:00', closeTime: '18:00' },
  ]);
  const [onboardBreakDuration, setOnboardBreakDuration] = useState(60);
  const [onboardEnableAutoLogout, setOnboardEnableAutoLogout] = useState(true);
  const [onboardAutoLogoutTime, setOnboardAutoLogoutTime] = useState('19:30');
  const [onboardFullDayMinHours, setOnboardFullDayMinHours] = useState(7.5);
  const [onboardShortLeaveMinHours, setOnboardShortLeaveMinHours] = useState(5.5);
  const [onboardHalfDayMinHours, setOnboardHalfDayMinHours] = useState(3.5);
  const [onboardAlertsEnabled, setOnboardAlertsEnabled] = useState(true);
  const [onboardRecipient, setOnboardRecipient] = useState<'admin' | 'manager' | 'both'>('both');
  const [onboardErrors, setOnboardErrors] = useState<{ [key: string]: string }>({});

  // Onboarding subform employee state
  const [onboardNewEmp, setOnboardNewEmp] = useState<Omit<Employee, 'id'>>({
    fullName: '',
    whatsappNumber: '',
    role: '',
    department: '',
    employeeId: '',
    email: '',
    joiningDate: new Date().toISOString().split('T')[0],
    employmentType: 'Full-time',
    isActive: true,
    appRole: 'Employee',
  });
  const [onboardEmpError, setOnboardEmpError] = useState('');

  const onboardFileInputRef = useRef<HTMLInputElement>(null);
  const [onboardEmployeeTab, setOnboardEmployeeTab] = useState<'manual' | 'bulk'>('manual');
  const [onboardBulkError, setOnboardBulkError] = useState('');
  const [onboardBulkSuccess, setOnboardBulkSuccess] = useState('');
  const [onboardCsvValidationLogs, setOnboardCsvValidationLogs] = useState<string[]>([]);

  const parseOnboardCSV = (text: string) => {
    const lines = text.split(/\r?\n/);
    if (lines.length < 2) return { parsedEmployees: [], validationLogs: [] };

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());

    const parsedEmployees: Employee[] = [];
    const duplicates = new Set(onboardEmployees.map((e) => e.whatsappNumber.trim()));
    const validationLogs: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values: string[] = [];
      let currentVal = '';
      let insideQuote = false;

      for (let charIdx = 0; charIdx < line.length; charIdx++) {
        const char = line[charIdx];
        if (char === '"') {
          insideQuote = !insideQuote;
        } else if (char === ',' && !insideQuote) {
          values.push(currentVal.trim());
          currentVal = '';
        } else {
          currentVal += char;
        }
      }
      values.push(currentVal.trim());

      const row: { [key: string]: string } = {};
      headers.forEach((header, idx) => {
        if (values[idx] !== undefined) {
          row[header] = values[idx].replace(/^"|"$/g, '');
        }
      });

      const fullName = row['full name'] || '';
      const whatsappNumber = row['whatsapp number'] || '';
      const role = row['role'] || row['organization role'] || row['designation'] || '';
      const department = row['department'] || '';
      const employeeId = row['employee id'] || '';
      const email = row['email'] || row['email address'] || '';
      const joiningDate = row['joining date (yyyy-mm-dd)'] || row['joining date'] || '';

      let employmentType: Employee['employmentType'] = 'Full-time';
      const rawEmpType = (row['employment type'] || '').toLowerCase();
      if (rawEmpType.includes('part')) employmentType = 'Part-time';
      else if (rawEmpType.includes('contract')) employmentType = 'Contract';
      else if (rawEmpType.includes('intern')) employmentType = 'Intern';

      const isActive = (row['active status'] || 'ON').toUpperCase() !== 'OFF';

      let appRole: Employee['appRole'] = 'Employee';
      const rawAppRole = (row['app role'] || '').toLowerCase();
      if (rawAppRole.includes('manager')) appRole = 'Manager';

      let cleanedPhone = whatsappNumber.replace(/[^\d+]/g, '');
      if (cleanedPhone.includes('+')) {
        cleanedPhone = '+' + cleanedPhone.replace(/\+/g, '');
      }
      if (cleanedPhone.startsWith('0')) {
        cleanedPhone = cleanedPhone.substring(1);
      } else if (cleanedPhone.startsWith('+0')) {
        cleanedPhone = '+' + cleanedPhone.substring(2);
      }

      const tempEmp: Omit<Employee, 'id'> = {
        fullName,
        whatsappNumber: cleanedPhone,
        role,
        department,
        employeeId,
        email,
        joiningDate,
        employmentType,
        isActive,
        appRole,
      };

      const rowErrors = validateEmployee(tempEmp);
      const isUniqueInBatch = !parsedEmployees.some(
        (e) => e.whatsappNumber.trim() === cleanedPhone.trim()
      );

      const rowNum = i + 1;
      const errorMsgs: string[] = [];

      if (Object.keys(rowErrors).length > 0) {
        Object.entries(rowErrors).forEach(([field, msg]) => {
          errorMsgs.push(`${field}: ${msg}`);
        });
      }
      if (!isUniqueInBatch) {
        if (!errorMsgs.some(m => m.includes("Duplicate number in CSV file"))) {
          errorMsgs.push("WhatsApp number: Duplicate number in CSV file");
        }
      }
      const existsInDb = onboardEmployees.some((e) => e.whatsappNumber.trim() === cleanedPhone.trim());
      if (existsInDb) {
        if (!errorMsgs.some(m => m.toLowerCase().includes("unique") || m.toLowerCase().includes("exists"))) {
          errorMsgs.push("WhatsApp number: Already exists in database");
        }
      }

      if (errorMsgs.length === 0) {
        parsedEmployees.push({
          ...tempEmp,
          id: 'onb-csv-' + Math.random().toString(36).substring(2, 9),
        });
        duplicates.add(cleanedPhone.trim());
      } else {
        const identifier = fullName || `Row ${rowNum}`;
        validationLogs.push(`Row ${rowNum} (${identifier}): ${errorMsgs.join('; ')}`);
      }
    }

    return { parsedEmployees, validationLogs };
  };

  const handleOnboardFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOnboardBulkError('');
    setOnboardBulkSuccess('');
    setOnboardCsvValidationLogs([]);

    if (!file.name.endsWith('.csv')) {
      setOnboardBulkError('Please upload a valid CSV file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const { parsedEmployees, validationLogs } = parseOnboardCSV(text);

        setOnboardCsvValidationLogs(validationLogs);

        if (parsedEmployees.length === 0) {
          setOnboardBulkError('No valid employee records found. Check columns and duplicates.');
          return;
        }

        setOnboardEmployees([...onboardEmployees, ...parsedEmployees]);
        setOnboardBulkSuccess(
          `Successfully imported ${parsedEmployees.length} employees.${validationLogs.length > 0 ? ` Skipped ${validationLogs.length} rows with errors/duplicates.` : ''
          }`
        );
      } catch (err) {
        setOnboardBulkError('Error parsing CSV. Please use the provided template.');
      }
    };
    reader.readAsText(file);
  };

  // Auto-sync onboarding values once data gets loaded
  useEffect(() => {
    if (data) {
      setOnboardBusinessName(data.businessInfo.businessName || '');
      setOnboardAdminFullName(data.businessInfo.adminFullName || '');
      const countryName = data.businessInfo.country || '';
      const foundCountry = Country.getAllCountries().find(c => c.name.toLowerCase() === countryName.toLowerCase());
      const cCode = foundCountry ? foundCountry.isoCode : 'IN';
      setOnboardCountryCode(cCode);

      const stateName = data.businessInfo.state || '';
      const foundState = State.getStatesOfCountry(cCode).find(s => s.name.toLowerCase() === stateName.toLowerCase());
      setOnboardStateCode(foundState ? foundState.isoCode : '');

      setOnboardBusinessType(data.businessInfo.businessType || '');
      setOnboardCity(data.businessInfo.city || '');
      setOnboardEmployeeCount(data.businessInfo.employeeCount || '1-5 employees');
      setOnboardAdminEmail(data.businessInfo.adminEmail || '');
      setOnboardEmployees(data.employees || []);

      if (data.attendanceSettings) {
        setOnboardAlertsEnabled(data.attendanceSettings.enableNotifications);
        setOnboardRecipient(data.attendanceSettings.notificationRecipient);
        setOnboardBreakDuration(data.attendanceSettings.breakDuration ?? 60);
        setOnboardDaySchedules(data.attendanceSettings.daySchedules || DEFAULT_MOCK_DATA.attendanceSettings!.daySchedules);
        setOnboardEnableAutoLogout(data.attendanceSettings.enableAutoLogout ?? true);
        setOnboardAutoLogoutTime(data.attendanceSettings.autoLogoutTime ?? '19:30');
        setOnboardFullDayMinHours((data.attendanceSettings.fullDayMinMinutes ?? 450) / 60);
        setOnboardShortLeaveMinHours((data.attendanceSettings.shortLeaveMinMinutes ?? 330) / 60);
        setOnboardHalfDayMinHours((data.attendanceSettings.halfDayMinMinutes ?? 210) / 60);
      }
    }
  }, [data]);

  const handleOnboardAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    setOnboardEmpError('');
    const name = onboardNewEmp.fullName.trim();
    const phone = onboardNewEmp.whatsappNumber.trim();
    const role = onboardNewEmp.role.trim();

    if (!name) {
      setOnboardEmpError('Full Name is required');
      return;
    }
    if (!phone) {
      setOnboardEmpError('WhatsApp number is required');
      return;
    }
    const phoneRegex = /^\+?[1-9]\d{7,14}$/;
    if (!phoneRegex.test(phone.replace(/[\s-]/g, ''))) {
      setOnboardEmpError('Invalid phone number format (e.g. +1234567890)');
      return;
    }
    const dup = onboardEmployees.some(emp => emp.whatsappNumber.trim() === phone.trim());
    if (dup) {
      setOnboardEmpError('This WhatsApp number is already added');
      return;
    }
    if (!role) {
      setOnboardEmpError('Role/Designation is required');
      return;
    }

    const added: Employee = {
      ...onboardNewEmp,
      id: 'onb-' + Math.random().toString(36).substring(2, 9),
    };
    setOnboardEmployees([...onboardEmployees, added]);
    setOnboardNewEmp({
      fullName: '',
      whatsappNumber: '',
      role: '',
      department: '',
      employeeId: '',
      email: '',
      joiningDate: new Date().toISOString().split('T')[0],
      employmentType: 'Full-time',
      isActive: true,
      appRole: 'Employee',
    });
  };

  const handleOnboardRemoveEmployee = (id: string) => {
    setOnboardEmployees(onboardEmployees.filter(emp => emp.id !== id));
  };

  const validateOnboardStep1 = () => {
    const errs: { [key: string]: string } = {};
    if (!onboardBusinessName.trim()) errs.businessName = 'Business Name is required';
    if (!onboardBusinessType.trim()) errs.businessType = 'Business Domain is required';
    const statesList = State.getStatesOfCountry(onboardCountryCode) || [];
    if (statesList.length > 0 && !onboardStateCode) {
      errs.state = 'State is required';
    }
    if (!onboardCity.trim()) errs.city = 'City is required';
    setOnboardErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateOnboardStep2 = () => {
    const errs: { [key: string]: string } = {};
    if (!onboardAdminFullName.trim()) errs.adminFullName = 'Admin Full Name is required';
    if (!onboardAdminEmail.trim()) {
      errs.adminEmail = 'Admin Email is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(onboardAdminEmail)) {
        errs.adminEmail = 'Invalid email format';
      }
    }
    setOnboardErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateOnboardStep3 = () => {
    const errs: { [key: string]: string } = {};
    if (onboardEmployees.length === 0) {
      errs.employees = 'Please register at least one employee/agent to continue onboarding';
    }
    setOnboardErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleOnboardNext = () => {
    if (onboardStep === 1) {
      if (validateOnboardStep1()) setOnboardStep(2);
    } else if (onboardStep === 2) {
      if (validateOnboardStep2()) setOnboardStep(3);
    } else if (onboardStep === 3) {
      if (validateOnboardStep3()) setOnboardStep(4);
    }
  };

  const handleOnboardPrev = () => {
    if (onboardStep > 1) {
      setOnboardStep(onboardStep - 1);
    }
  };

  const handleOnboardSubmit = () => {
    if (!data) return;

    const selectedCountryObj = Country.getAllCountries().find(c => c.isoCode === onboardCountryCode);
    const countryName = selectedCountryObj ? selectedCountryObj.name : (data.businessInfo.country || 'India');

    const selectedStateObj = onboardStateCode ? State.getStatesOfCountry(onboardCountryCode).find(s => s.isoCode === onboardStateCode) : null;
    const stateName = selectedStateObj ? selectedStateObj.name : '';

    const updatedData: RegistrationData = {
      ...data,
      businessInfo: {
        ...data.businessInfo,
        businessName: onboardBusinessName,
        adminFullName: onboardAdminFullName,
        businessType: onboardBusinessType,
        country: countryName,
        state: stateName,
        city: onboardCity,
        adminEmail: onboardAdminEmail,
        employeeCount: onboardEmployeeCount,
      },
      employees: onboardEmployees,
      attendanceSettings: {
        enableNotifications: onboardAlertsEnabled,
        notificationRecipient: onboardRecipient,
        breakDuration: onboardBreakDuration,
        daySchedules: onboardDaySchedules,
        holidays: data.attendanceSettings?.holidays || [
          { id: 'h1', name: "New Year's Day", date: '2026-01-01' },
          { id: 'h2', name: 'Independence Day', date: '2026-08-15' },
          { id: 'h3', name: 'Christmas Day', date: '2026-12-25' },
        ],
        enableAutoLogout: onboardEnableAutoLogout,
        autoLogoutTime: onboardAutoLogoutTime,
        fullDayMinMinutes: Math.round(onboardFullDayMinHours * 60),
        shortLeaveMinMinutes: Math.round(onboardShortLeaveMinHours * 60),
        halfDayMinMinutes: Math.round(onboardHalfDayMinHours * 60),
      }
    };

    localStorage.setItem('oowl_registration', JSON.stringify(updatedData));
    setData(updatedData);
    setEmployees(updatedData.employees);
    setSuccessAlert('Onboarding completed successfully. Your bot console is ready.');
  };

  // Simple client-side CSV parser
  const parseCSV = (text: string) => {
    const lines = text.split(/\r?\n/);
    if (lines.length < 2) return { parsedEmployees: [], validationLogs: [] };

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());

    const parsedEmployees: Employee[] = [];
    const duplicates = new Set(employees.map((e) => e.whatsappNumber.trim()));
    const validationLogs: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values: string[] = [];
      let currentVal = '';
      let insideQuote = false;

      for (let charIdx = 0; charIdx < line.length; charIdx++) {
        const char = line[charIdx];
        if (char === '"') {
          insideQuote = !insideQuote;
        } else if (char === ',' && !insideQuote) {
          values.push(currentVal.trim());
          currentVal = '';
        } else {
          currentVal += char;
        }
      }
      values.push(currentVal.trim());

      const row: { [key: string]: string } = {};
      headers.forEach((header, idx) => {
        if (values[idx] !== undefined) {
          row[header] = values[idx].replace(/^"|"$/g, '');
        }
      });

      const fullName = row['full name'] || '';
      const whatsappNumber = row['whatsapp number'] || '';
      const role = row['role'] || row['organization role'] || row['designation'] || '';
      const department = row['department'] || '';
      const employeeId = row['employee id'] || '';
      const email = row['email'] || row['email address'] || '';
      const joiningDate = row['joining date (yyyy-mm-dd)'] || row['joining date'] || '';

      let employmentType: Employee['employmentType'] = 'Full-time';
      const rawEmpType = (row['employment type'] || '').toLowerCase();
      if (rawEmpType.includes('part')) employmentType = 'Part-time';
      else if (rawEmpType.includes('contract')) employmentType = 'Contract';
      else if (rawEmpType.includes('intern')) employmentType = 'Intern';

      const isActive = (row['active status'] || 'ON').toUpperCase() !== 'OFF';

      let appRole: Employee['appRole'] = 'Employee';
      const rawAppRole = (row['app role'] || '').toLowerCase();
      if (rawAppRole.includes('manager')) appRole = 'Manager';

      // Clean WhatsApp number to follow the same sanitization rule
      let cleanedPhone = whatsappNumber.replace(/[^\d+]/g, '');
      if (cleanedPhone.includes('+')) {
        cleanedPhone = '+' + cleanedPhone.replace(/\+/g, '');
      }
      if (cleanedPhone.startsWith('0')) {
        cleanedPhone = cleanedPhone.substring(1);
      } else if (cleanedPhone.startsWith('+0')) {
        cleanedPhone = '+' + cleanedPhone.substring(2);
      }

      const tempEmp: Omit<Employee, 'id'> = {
        fullName,
        whatsappNumber: cleanedPhone,
        role,
        department,
        employeeId,
        email,
        joiningDate,
        employmentType,
        isActive,
        appRole,
      };

      const rowErrors = validateEmployee(tempEmp);
      const isUniqueInBatch = !parsedEmployees.some(
        (e) => e.whatsappNumber.trim() === cleanedPhone.trim()
      );

      const rowNum = i + 1;
      const errorMsgs: string[] = [];

      if (Object.keys(rowErrors).length > 0) {
        Object.entries(rowErrors).forEach(([field, msg]) => {
          errorMsgs.push(`${field}: ${msg}`);
        });
      }
      if (!isUniqueInBatch) {
        if (!errorMsgs.some(m => m.includes("Duplicate number in CSV file"))) {
          errorMsgs.push("WhatsApp number: Duplicate number in CSV file");
        }
      }
      const existsInDb = employees.some((e) => e.whatsappNumber.trim() === cleanedPhone.trim());
      if (existsInDb) {
        if (!errorMsgs.some(m => m.toLowerCase().includes("unique") || m.toLowerCase().includes("exists"))) {
          errorMsgs.push("WhatsApp number: Already exists in database");
        }
      }

      if (errorMsgs.length === 0) {
        parsedEmployees.push({
          ...tempEmp,
          id: Math.random().toString(36).substring(2, 9),
        });
        duplicates.add(cleanedPhone.trim());
      } else {
        const identifier = fullName || `Row ${rowNum}`;
        validationLogs.push(`Row ${rowNum} (${identifier}): ${errorMsgs.join('; ')}`);
      }
    }

    return { parsedEmployees, validationLogs };
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBulkError('');
    setBulkSuccess('');
    setCsvValidationLogs([]);

    if (!file.name.endsWith('.csv')) {
      setBulkError('Please upload a valid CSV file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const { parsedEmployees, validationLogs } = parseCSV(text);

        setCsvValidationLogs(validationLogs);

        if (parsedEmployees.length === 0) {
          setBulkError('No valid employee records found. Check columns and duplicates.');
          return;
        }

        const updatedEmployees = [...employees, ...parsedEmployees];
        setEmployees(updatedEmployees);
        if (data) {
          const updatedData = { ...data, employees: updatedEmployees };
          setData(updatedData);
          localStorage.setItem('oowl_registration', JSON.stringify(updatedData));
        }

        setBulkSuccess(
          `Successfully imported ${parsedEmployees.length} employees.${validationLogs.length > 0 ? ` Skipped ${validationLogs.length} rows with errors/duplicates.` : ''
          }`
        );
      } catch (err) {
        setBulkError('Error parsing CSV. Please use the provided template.');
      }
    };
    reader.readAsText(file);
  };


  // Load registration data
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = window.localStorage.getItem('oowl_registration');
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as RegistrationData;
          setData(parsed);
          setEmployees(parsed.employees || []);
        } catch (e) {
          console.error(e);
          setData(DEFAULT_MOCK_DATA);
          setEmployees(DEFAULT_MOCK_DATA.employees);
        }
      } else {
        setData(DEFAULT_MOCK_DATA);
        setEmployees(DEFAULT_MOCK_DATA.employees);
      }

      // Check query parameter for success notifications
      const params = new URLSearchParams(window.location.search);
      if (params.get('registered') === 'true') {
        setSuccessAlert('Your organization is registered successfully. Welcome to your oowl.in Bot Console.');
        window.history.replaceState(null, '', window.location.pathname);
      } else if (params.get('login') === 'success') {
        setSuccessAlert('👋 Login successfully! Welcome back.');
        window.history.replaceState(null, '', window.location.pathname);
      }
    }
  }, []);

  // Auto-dismiss success alert toast after 4 seconds
  useEffect(() => {
    if (successAlert) {
      const timer = setTimeout(() => {
        setSuccessAlert(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [successAlert]);

  const validateEmployee = (emp: Omit<Employee, 'id'>, existingId?: string) => {
    const errors: { [key: string]: string } = {};

    if (!emp.fullName.trim()) errors.fullName = 'Full name is required';

    if (!emp.whatsappNumber.trim()) {
      errors.whatsappNumber = 'WhatsApp number is required';
    } else {
      const phoneRegex = /^\+?[1-9]\d{7,14}$/;
      if (!phoneRegex.test(emp.whatsappNumber.replace(/[\s-]/g, ''))) {
        errors.whatsappNumber = 'Invalid phone number format (e.g. +1234567890)';
      } else {
        const duplicate = employees.find(
          (e) => e.whatsappNumber.trim() === emp.whatsappNumber.trim() && e.id !== existingId
        );
        if (duplicate) {
          errors.whatsappNumber = 'WhatsApp number must be unique';
        }
      }
    }

    if (!emp.role.trim()) errors.role = 'Job profile is required';
    if (!emp.employmentType) errors.employmentType = 'Employment type is required';
    if (!emp.appRole) errors.appRole = 'App role is required';

    if (emp.email && emp.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emp.email)) {
        errors.email = 'Invalid email address';
      }
    }

    return errors;
  };

  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateEmployee(newEmp);
    if (Object.keys(errors).length > 0) {
      setAddFormErrors(errors);
      return;
    }
    setAddFormErrors({});

    const addedEmployee: Employee = {
      ...newEmp,
      id: Math.random().toString(36).substring(2, 9),
    };

    const updatedEmployees = [...employees, addedEmployee];
    setEmployees(updatedEmployees);
    if (data) {
      const updatedData = { ...data, employees: updatedEmployees };
      setData(updatedData);
      localStorage.setItem('oowl_registration', JSON.stringify(updatedData));
    }

    setNewEmp({
      fullName: '',
      whatsappNumber: '',
      role: '',
      department: '',
      employeeId: '',
      email: '',
      joiningDate: '',
      employmentType: 'Full-time',
      reportingManager: '',
      isActive: true,
      appRole: 'Employee',
    });
    setShowAddModal(false);
  };

  const handleSaveEditEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee) return;

    const errors = validateEmployee(editingEmployee, editingEmployee.id);
    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }
    setEditErrors({});

    const updatedEmployees = employees.map((emp) =>
      emp.id === editingEmployee.id ? editingEmployee : emp
    );
    setEmployees(updatedEmployees);
    if (data) {
      const updatedData = { ...data, employees: updatedEmployees };
      setData(updatedData);
      localStorage.setItem('oowl_registration', JSON.stringify(updatedData));
    }

    if (selectedMonitorEmployee?.id === editingEmployee.id) {
      setSelectedMonitorEmployee(editingEmployee);
    }

    setEditingEmployee(null);
  };

  const handleDeleteEmployee = (id: string) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this employee?");
    if (!confirmDelete) return;

    const filtered = employees.filter((e) => e.id !== id);
    const cleaned = filtered.map((e) => {
      if (e.reportingManager === id) {
        return { ...e, reportingManager: '' };
      }
      return e;
    });

    setEmployees(cleaned);
    if (data) {
      const updatedData = { ...data, employees: cleaned };
      setData(updatedData);
      localStorage.setItem('oowl_registration', JSON.stringify(updatedData));
    }

    if (selectedMonitorEmployee?.id === id) {
      setSelectedMonitorEmployee(null);
    }
  };

  const handleToggleEmployeeActive = (id: string) => {
    const updated = employees.map((emp) =>
      emp.id === id ? { ...emp, isActive: !emp.isActive } : emp
    );
    setEmployees(updated);
    if (data) {
      const updatedData = { ...data, employees: updated };
      setData(updatedData);
      localStorage.setItem('oowl_registration', JSON.stringify(updatedData));
    }
  };



  // We no longer need a null check since data is initialized with DEFAULT_MOCK_DATA

  const attSettings = data.attendanceSettings || {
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
  };

  const getTodayStatus = () => {
    const today = new Date();
    const todayDayOfWeek = today.toLocaleDateString('en-US', { weekday: 'long' });

    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;

    const activeHoliday = (attSettings.holidays || []).find((h) => h.date === todayStr);
    if (activeHoliday) {
      return { status: `Holiday (${activeHoliday.name})`, type: 'holiday' };
    }

    const schedule = (attSettings.daySchedules || []).find((s) => s.day === todayDayOfWeek);
    if (schedule && schedule.isClosed) {
      return { status: `Weekly Off (${todayDayOfWeek})`, type: 'off' };
    }

    const formatTime = (timeStr: string) => {
      if (!timeStr) return '';
      const [hStr, mStr] = timeStr.split(':');
      const h = parseInt(hStr);
      const ampm = h >= 12 ? 'PM' : 'AM';
      const hours = h % 12 || 12;
      return `${hours}:${mStr} ${ampm}`;
    };

    const opens = schedule ? schedule.openTime : '10:00';
    const closes = schedule ? schedule.closeTime : '18:00';

    return {
      status: `Work Day (${formatTime(opens)} - ${formatTime(closes)})`,
      type: 'work'
    };
  };

  const todayStatus = getTodayStatus();

  const weeklyOffDays = (attSettings.daySchedules || [])
    .filter((s) => s.isClosed)
    .map((s) => s.day);

  return (
    <div className="flex-1 flex flex-col bg-bg-app font-sans text-text-primary min-h-screen">

      {/* Top Header */}
      <header className="border-b border-border-theme/80 bg-bg-card/60 backdrop-blur-md h-16 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Logo className="w-8 h-8" />
          <div className="text-left">
            <h1 className="text-sm font-bold leading-none">{data.businessInfo.businessName}</h1>
            <span className="hidden sm:block text-[10px] text-text-muted font-medium">oowl.in Organization Dashboard</span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-secondary-500/10 border border-secondary-500/20 text-secondary-600 dark:text-secondary-400 rounded-full text-[11px] font-bold">
            <span className="w-2 h-2 rounded-full bg-secondary-500 animate-pulse" />
            <span className="hidden sm:inline">🤖 Bot Status: </span><span className="sm:hidden">🤖 </span>Active
          </div>

          <Link
            href="/settings"
            className="text-xs px-2.5 sm:px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-text-secondary rounded-lg transition-colors font-medium border border-border-theme"
          >
            Edit Settings
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">

        {/* Persistent Warning Alert for Incomplete Profile */}
        {isProfileIncomplete && (
          <Alert variant="warning" className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl border-amber-500/20 bg-amber-500/5 text-amber-800 dark:text-amber-300 shadow-md">
            <div className="flex items-start sm:items-center gap-3">
              <span className="text-xl flex-shrink-0">⚠️</span>
              <div className="space-y-0.5 text-left">
                <span className="block text-xs font-bold uppercase tracking-wider">Profile Setup Incomplete</span>
                <p className="text-[11px] leading-relaxed text-amber-750 dark:text-amber-400">
                  Please configure your remaining business profile details (Business Type, City, Admin Email, and Employee Count) in the Settings page to complete your onboarding and activate the bot router.
                </p>
              </div>
            </div>
            <Link
              href="/settings"
              className="mt-3 sm:mt-0 px-4 py-2 bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-550 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 hover:scale-[1.02] flex-shrink-0"
            >
              Complete Setup
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </Alert>
        )}

        {successAlert && (
          <div className="fixed top-20 right-4 z-[100] animate-slideIn">
            <div className="relative overflow-hidden shadow-xl rounded-2xl max-w-sm">
              <Alert variant="success" className="flex items-center gap-3.5 py-3.5 pr-4 pl-4 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-secondary-500/20">
                <div className="w-5 h-5 bg-secondary-500 rounded-full flex items-center justify-center text-white flex-shrink-0 shadow-[0_0_8px_rgba(16,185,129,0.3)] animate-bounce">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="flex-1 text-left text-xs font-semibold text-text-primary pr-2">
                  {successAlert}
                </div>
                <button
                  onClick={() => setSuccessAlert(null)}
                  className="text-text-muted hover:text-text-primary text-base font-extrabold focus:outline-none pl-2 border-l border-border-theme/60 cursor-pointer"
                >
                  &times;
                </button>
              </Alert>
              {/* Auto-dismiss progress bar indicator */}
              <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-secondary-100/30 dark:bg-secondary-900/30 overflow-hidden">
                <div className="h-full bg-secondary-500 animate-toastProgress" />
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Stats & Employee Table (Left Hand - cols-7) */}
          <div className="lg:col-span-7 space-y-6">

            {/* Stats widgets */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <Card className="p-3 sm:p-4 space-y-1" as="div">
                <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block text-left truncate">Total Team Members</span>
                <p className="text-2xl font-extrabold text-text-primary text-left">{employees.length}</p>
              </Card>
              <Card className="p-3 sm:p-4 space-y-1" as="div">
                <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block text-left truncate">Routed Messages</span>
                <p className="text-2xl font-extrabold text-primary-500 text-left">1,482</p>
              </Card>
              <Card className="p-3 sm:p-4 space-y-1" as="div">
                <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block text-left truncate">Active Members</span>
                <p className="text-2xl font-extrabold text-secondary-500 text-left">
                  {employees.filter((e) => e.isActive).length}
                </p>
              </Card>
            </div>

            {/* Attendance Bot Rules Dashboard Widget */}
            <Card className="p-4 border-l-4 border-primary-500 bg-primary-500/5 dark:bg-primary-955/20 space-y-3" as="div">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-extrabold text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                      ⚙️ Active WhatsApp Attendance Rules
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${todayStatus.type === 'work'
                      ? 'bg-secondary-500/10 text-secondary-600 border border-secondary-500/20'
                      : todayStatus.type === 'holiday'
                        ? 'bg-danger-500/10 text-danger-600 border border-danger-500/20'
                        : 'bg-zinc-100 dark:bg-zinc-800 text-text-muted border border-border-theme'
                      }`}>
                      {todayStatus.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-text-muted">
                    The bot uses these live timings and calendars to route check-in verification alerts.
                  </p>
                </div>

                <Link
                  href="/settings"
                  className="text-[10px] font-bold text-primary-650 hover:text-primary-750 hover:underline flex-shrink-0 flex items-center gap-0.5"
                >
                  Configure Rules
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-border-theme/40 text-[10px] text-text-secondary">
                <div className="space-y-0.5 text-left">
                  <span className="text-text-muted block">Allowed Break Limit:</span>
                  <span className="font-bold text-text-primary">{attSettings.breakDuration} minutes</span>
                </div>
                <div className="space-y-0.5 text-left">
                  <span className="text-text-muted block">Notification Recipient:</span>
                  <span className="font-bold text-text-primary uppercase">
                    {!attSettings.enableNotifications
                      ? 'Disabled'
                      : attSettings.notificationRecipient === 'both'
                        ? 'Admin & Manager'
                        : `${attSettings.notificationRecipient} only`}
                  </span>
                </div>
                <div className="space-y-0.5 text-left">
                  <span className="text-text-muted block">Weekly Holidays:</span>
                  <span className="font-bold text-text-primary truncate block" title={weeklyOffDays.join(', ')}>
                    {weeklyOffDays.length > 0 ? weeklyOffDays.join(', ') : 'None'}
                  </span>
                </div>
              </div>
            </Card>

            {/* Daily Attendance Report */}
            <Card className="p-5 space-y-4" as="div">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border-theme pb-3">
                <div className="text-left">
                  <h3 className="text-sm font-bold text-text-primary">Daily Attendance Report</h3>
                  <p className="text-[11px] text-text-muted">
                    Live report of employee check-in logs routed by oowl.in Bot.
                  </p>
                </div>
                <div className="flex items-center gap-2.5 self-start sm:self-center">
                  <span className="hidden sm:inline-block text-[10px] bg-zinc-100 dark:bg-zinc-800 text-text-secondary px-2 py-1 rounded font-mono font-bold">
                    Admin line: {data.credentials.whatsappNumber}
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-border-theme/80 text-text-muted font-semibold">
                      <th className="py-2.5">Teammate</th>
                      <th>Date</th>
                      <th>Check-In</th>
                      <th>Check-Out</th>
                      <th className="text-center">Duration</th>
                      <th className="text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-theme/40 text-text-secondary">
                    {getAttendanceLogs().map((log) => (
                      <tr key={log.id} className="hover:bg-zinc-100/30 dark:hover:bg-zinc-900/20 group transition-colors">
                        <td className="py-3 font-semibold text-text-primary">
                          <div className="flex flex-col text-left">
                            <span>{log.fullName}</span>
                            <span className="text-[10px] text-text-muted">{log.role}</span>
                          </div>
                        </td>
                        <td>{log.date}</td>
                        <td className="font-mono">{log.checkIn}</td>
                        <td className="font-mono">{log.checkOut}</td>
                        <td className="text-center font-mono">{log.duration}</td>
                        <td className="text-right">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${log.status === 'Present'
                            ? 'bg-secondary-500/10 text-secondary-600 dark:text-secondary-400 border border-secondary-500/25'
                            : log.status === 'Late'
                              ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25'
                              : log.status === 'Half Day'
                                ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/25'
                                : log.status === 'Short Leave'
                                  ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border border-yellow-500/25'
                                  : 'bg-danger-500/10 text-danger-600 dark:text-danger-400 border border-danger-500/25'
                            }`}>
                            {log.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {employees.length === 0 && (
                      <tr>
                        <td colSpan={6} className="text-center py-6 text-text-muted">
                          No team attendance logged yet. Employees will appear here once verified by bot.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Team Directory & Routing Card */}
            <Card className="p-5 space-y-4" as="div">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border-theme pb-3 text-left">
                <div>
                  <h3 className="text-sm font-bold text-text-primary">Team Directory & Routing</h3>
                  <p className="text-[11px] text-text-muted">
                    Configure phone numbers, permission roles, and audit active chatbot sessions.
                  </p>
                </div>
                <Button
                  onClick={() => setShowAddModal(true)}
                  variant="primary"
                  size="sm"
                  className="py-1.5 px-3 text-xs font-bold self-start sm:self-center flex items-center gap-1 shadow-sm hover:scale-[1.02] transition-transform"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  Register Employee
                </Button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-border-theme/80 text-text-muted font-semibold">
                      <th className="py-2.5">Teammate</th>
                      <th>WhatsApp Number</th>
                      <th>Designation & Dept</th>
                      <th className="text-center">Bot Router</th>
                      <th className="text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-theme/40 text-text-secondary">
                    {employees.map((emp) => (
                      <tr
                        key={emp.id}
                        className={`hover:bg-zinc-100/30 dark:hover:bg-zinc-900/20 transition-colors group ${selectedMonitorEmployee?.id === emp.id ? 'bg-primary-500/5 dark:bg-primary-500/10' : ''
                          }`}
                      >
                        <td className="py-3 font-semibold text-text-primary">
                          <div className="flex flex-col text-left">
                            <span className="flex items-center gap-1.5">
                              {emp.fullName}
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${emp.appRole === 'Manager'
                                ? 'bg-primary-500/10 text-primary-600 dark:text-primary-400 border border-primary-500/20'
                                : 'bg-zinc-100 dark:bg-zinc-800 text-text-muted border border-border-theme'
                                }`}>
                                {emp.appRole}
                              </span>
                            </span>
                            <span className="text-[10px] text-text-muted font-mono">{emp.employeeId || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="font-mono">{emp.whatsappNumber}</td>
                        <td>
                          <div className="flex flex-col text-left">
                            <span>{emp.role}</span>
                            <span className="text-[10px] text-text-muted">{emp.department || 'General'}</span>
                          </div>
                        </td>
                        <td className="text-center">
                          <div className="flex justify-center">
                            <Switch
                              checked={emp.isActive}
                              onChange={() => handleToggleEmployeeActive(emp.id)}
                              size="sm"
                            />
                          </div>
                        </td>
                        <td className="text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Chat Monitor Audit Button */}
                            <button
                              type="button"
                              onClick={() => setSelectedMonitorEmployee(emp)}
                              className={`p-1.5 rounded-lg border transition-all ${selectedMonitorEmployee?.id === emp.id
                                ? 'bg-secondary-500/10 border-secondary-500/30 text-secondary-600 dark:text-secondary-400'
                                : 'bg-zinc-50 border-border-theme text-text-secondary hover:text-secondary-500 dark:bg-zinc-900/40'
                                }`}
                              title="Audit Bot Chats"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                              </svg>
                            </button>

                            {/* Edit Button */}
                            <button
                              type="button"
                              onClick={() => setEditingEmployee(emp)}
                              className="p-1.5 rounded-lg border border-border-theme bg-zinc-50 text-text-secondary hover:text-primary-500 dark:bg-zinc-900/40 transition-colors"
                              title="Edit Teammate"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                            </button>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={() => handleDeleteEmployee(emp.id)}
                              className="p-1.5 rounded-lg border border-border-theme bg-zinc-50 text-text-secondary hover:text-danger-500 dark:bg-zinc-900/40 transition-colors"
                              title="Remove Teammate"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {employees.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-text-muted">
                          No team channels configured. Click "Register Employee" or complete onboarding to configure bot routers.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Supervisor Chat Monitor (Right Hand - cols-5) */}
          <Card className="lg:col-span-5 p-5 flex flex-col h-[560px]" as="div">
            {selectedMonitorEmployee ? (
              <>
                {/* Header Info */}
                <div className="border-b border-border-theme pb-3 mb-4 flex justify-between items-center text-left">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-text-primary flex items-center gap-1.5">
                      <span className="inline-block w-2.5 h-2.5 rounded-full bg-secondary-500 animate-pulse" />
                      Monitoring: {selectedMonitorEmployee.fullName}
                    </h3>
                    <p className="text-[10px] text-text-muted">
                      Channel: <span className="font-mono">{selectedMonitorEmployee.whatsappNumber}</span> • {selectedMonitorEmployee.role}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedMonitorEmployee(null)}
                    className="text-text-muted hover:text-text-primary text-xs font-bold"
                  >
                    Clear
                  </button>
                </div>

                {/* Chat Feed Stream */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 custom-scrollbar text-xs">
                  {getConversationForEmployee(selectedMonitorEmployee).map((msg) => {
                    const isBot = msg.sender === 'bot';
                    const isAgent = msg.sender === 'agent';

                    if (isBot) {
                      return (
                        <div key={msg.id} className="p-2.5 bg-zinc-100/50 dark:bg-zinc-900/30 border border-border-theme/40 rounded-xl text-[10px] font-mono leading-relaxed text-left text-primary-600 dark:text-primary-400">
                          {msg.content}
                        </div>
                      );
                    }

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col max-w-[85%] space-y-1 ${isAgent ? 'ml-auto items-end' : 'mr-auto items-start'
                          }`}
                      >
                        <div className="flex items-center gap-1.5 text-[9px] text-text-muted">
                          <span className="font-semibold text-text-secondary">{msg.senderName}</span>
                          <span className="text-[8px]">{msg.time}</span>
                        </div>

                        <div className={`p-3 rounded-2xl text-left ${isAgent
                          ? 'bg-primary-600 text-white rounded-tr-none'
                          : 'bg-zinc-150 dark:bg-zinc-800 text-text-secondary rounded-tl-none'
                          }`}>
                          <p className="leading-relaxed">{msg.content}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 pt-3 border-t border-border-theme text-[10px] text-text-muted text-center italic">
                  🔒 Supervisor View (Read-Only Chat Auditing)
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center gap-3 text-text-muted py-12">
                <svg className="w-12 h-12 text-zinc-300 dark:text-zinc-700 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <div className="text-xs space-y-1 max-w-[240px]">
                  <p className="font-bold text-text-secondary">Supervisor Chat Monitor</p>
                  <p className="text-[11px] leading-relaxed">
                    Select an employee from the directory list by clicking their speech bubble icon to inspect their active chatbot sessions.
                  </p>
                </div>
              </div>
            )}
          </Card>

        </div>
      </div>

      {/* Add Employee Modal Overlay */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-bg-card border border-border-theme dark:border-zinc-800 rounded-2xl p-6 max-w-lg w-full relative shadow-2xl space-y-4 animate-scaleUp text-left max-h-[95vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center border-b border-border-theme pb-2.5">
              <h3 className="text-sm font-bold text-text-primary">Register New Employee</h3>
              <button
                type="button"
                onClick={() => {
                  setShowAddModal(false);
                  setAddFormErrors({});
                }}
                className="text-text-muted hover:text-text-primary transition-colors font-bold text-base"
              >
                ✕
              </button>
            </div>

            {/* Tabs */}
            <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setAddEmployeeTab('manual');
                  setBulkError('');
                  setBulkSuccess('');
                  setCsvValidationLogs([]);
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${addEmployeeTab === 'manual'
                  ? 'bg-white dark:bg-zinc-900 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-text-muted hover:text-text-primary'
                  }`}
              >
                Manual Entry
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddEmployeeTab('bulk');
                  setBulkError('');
                  setBulkSuccess('');
                  setCsvValidationLogs([]);
                }}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${addEmployeeTab === 'bulk'
                  ? 'bg-white dark:bg-zinc-900 text-primary-600 dark:text-primary-400 shadow-sm'
                  : 'text-text-muted hover:text-text-primary'
                  }`}
              >
                Bulk Upload (CSV)
              </button>
            </div>

            {addEmployeeTab === 'manual' && (
              <form onSubmit={handleAddEmployee} className="space-y-3">
                <Input
                  type="text"
                  label="Full Name"
                  placeholder="e.g. John Doe"
                  value={newEmp.fullName}
                  onChange={(e) => {
                    setNewEmp({ ...newEmp, fullName: e.target.value });
                    setAddFormErrors({ ...addFormErrors, fullName: '' });
                  }}
                  error={addFormErrors.fullName}
                  required
                  className="py-1.5 text-xs rounded-lg"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Input
                    type="tel"
                    label="WhatsApp Number"
                    value={newEmp.whatsappNumber}
                    onChange={(e) => {
                      const val = e.target.value;
                      let cleaned = val.replace(/[^\d+]/g, '');
                      if (cleaned.includes('+')) {
                        cleaned = '+' + cleaned.replace(/\+/g, '');
                      }
                      if (cleaned.startsWith('0')) {
                        cleaned = cleaned.substring(1);
                      } else if (cleaned.startsWith('+0')) {
                        cleaned = '+' + cleaned.substring(2);
                      }
                      setNewEmp({ ...newEmp, whatsappNumber: cleaned });
                      setAddFormErrors({ ...addFormErrors, whatsappNumber: '' });
                    }}
                    placeholder="e.g. +14155552678"
                    error={addFormErrors.whatsappNumber}
                    required
                    className="py-1.5 text-xs rounded-lg"
                  />

                  <Input
                    type="text"
                    label="Job profile"
                    placeholder="e.g. Sales Representative"
                    value={newEmp.role}
                    onChange={(e) => {
                      setNewEmp({ ...newEmp, role: e.target.value });
                      setAddFormErrors({ ...addFormErrors, role: '' });
                    }}
                    error={addFormErrors.role}
                    required
                    className="py-1.5 text-xs rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Input
                    type="text"
                    label="Department"
                    placeholder="e.g. Sales"
                    value={newEmp.department}
                    onChange={(e) => setNewEmp({ ...newEmp, department: e.target.value })}
                    className="py-1.5 text-xs rounded-lg"
                  />

                  <Input
                    type="text"
                    label="Employee ID"
                    placeholder="e.g. GS-001"
                    value={newEmp.employeeId}
                    onChange={(e) => setNewEmp({ ...newEmp, employeeId: e.target.value })}
                    className="py-1.5 text-xs rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Input
                    type="email"
                    label="Email Address"
                    placeholder="e.g. john@globalsolutions.com"
                    value={newEmp.email}
                    onChange={(e) => {
                      setNewEmp({ ...newEmp, email: e.target.value });
                      setAddFormErrors({ ...addFormErrors, email: '' });
                    }}
                    error={addFormErrors.email}
                    className="py-1.5 text-xs rounded-lg"
                  />

                  <Input
                    type="date"
                    label="Joining Date"
                    placeholder="e.g. 2026-06-22"
                    value={newEmp.joiningDate}
                    onChange={(e) => setNewEmp({ ...newEmp, joiningDate: e.target.value })}
                    className="py-1.5 text-xs rounded-lg font-sans"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Select
                    label="Employment Type"
                    value={newEmp.employmentType}
                    onChange={(e) => setNewEmp({ ...newEmp, employmentType: e.target.value as Employee['employmentType'] })}
                    options={EMPLOYMENT_TYPES.map((t) => ({ value: t, label: t }))}
                    required
                    className="py-1.5 text-xs rounded-lg"
                  />

                  <Select
                    label="Reporting Manager"
                    value={newEmp.reportingManager}
                    onChange={(e) => setNewEmp({ ...newEmp, reportingManager: e.target.value })}
                    options={employees.map((e) => ({ value: e.id, label: `${e.fullName} (${e.role})` }))}
                    placeholder="Select Manager"
                    className="py-1.5 text-xs rounded-lg"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="space-y-1">
                    <span className="block text-sm font-medium text-text-secondary dark:text-zinc-300">
                      Role
                    </span>
                    <div className="flex gap-2">
                      <label className="flex items-center gap-1.5 text-xs cursor-pointer text-text-muted hover:text-text-primary">
                        <input
                          type="radio"
                          name="addAppRole"
                          checked={newEmp.appRole === 'Employee'}
                          onChange={() => setNewEmp({ ...newEmp, appRole: 'Employee' })}
                          className="text-primary-600 focus:ring-primary-500"
                        />
                        Employee
                      </label>
                      <label className="flex items-center gap-1.5 text-xs cursor-pointer text-text-muted hover:text-text-primary">
                        <input
                          type="radio"
                          name="addAppRole"
                          checked={newEmp.appRole === 'Manager'}
                          onChange={() => setNewEmp({ ...newEmp, appRole: 'Manager' })}
                          className="text-primary-600 focus:ring-primary-500"
                        />
                        Manager
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1">
                    <span className="text-sm font-medium text-text-secondary dark:text-zinc-300">
                      Active Status
                    </span>
                    <Switch
                      checked={newEmp.isActive}
                      onChange={(val) => setNewEmp({ ...newEmp, isActive: val })}
                      size="sm"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-border-theme mt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowAddModal(false);
                      setAddFormErrors({});
                    }}
                    className="flex-1 py-2 text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="flex-1 py-2 text-xs"
                  >
                    Register Employee
                  </Button>
                </div>
              </form>
            )}

            {addEmployeeTab === 'bulk' && (
              <div className="space-y-4 py-2">
                <div className="text-center p-6 border-2 border-dashed border-border-theme dark:border-zinc-800 rounded-2xl bg-bg-input/20 hover:border-primary-500/50 transition-colors flex flex-col items-center justify-center gap-2.5">
                  <svg className="w-8 h-8 text-text-muted dark:text-zinc-500 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <div className="text-xs space-y-1">
                    <p className="font-semibold text-text-primary">
                      Upload Employee CSV File
                    </p>
                    <p className="text-text-muted">
                      Drag and drop file here, or click to browse
                    </p>
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    accept=".csv"
                    className="hidden"
                  />

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-1.5 text-xs font-semibold"
                  >
                    Choose File
                  </Button>
                </div>

                {/* Template Download */}
                <div className="p-3 bg-bg-input/30 rounded-xl flex items-center justify-between border border-border-theme/60">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    <div className="text-[11px] leading-tight text-left">
                      <p className="font-bold text-text-secondary">CSV Template File</p>
                      <p className="text-text-muted">Formatted template containing standard headers</p>
                    </div>
                  </div>

                  <a
                    href="/employee-template.csv"
                    download
                    className="px-2.5 py-1 bg-primary-50 hover:bg-primary-100 text-primary-600 dark:bg-primary-950/50 dark:hover:bg-primary-950 dark:text-primary-400 rounded-lg text-[11px] font-bold transition-colors"
                  >
                    Download
                  </a>
                </div>

                {/* Status Feedbacks */}
                {bulkError && (
                  <Alert variant="danger">
                    {bulkError}
                  </Alert>
                )}
                {bulkSuccess && (
                  <Alert variant="success">
                    {bulkSuccess}
                  </Alert>
                )}

                {/* Detailed Validation Log */}
                {csvValidationLogs.length > 0 && (
                  <div className="p-3 bg-danger-50/10 border border-danger-200/50 rounded-xl space-y-2 text-left">
                    <span className="block text-[11px] font-bold text-danger-600 dark:text-danger-400 uppercase tracking-wider">
                      Skipped CSV Rows (Validation Warnings)
                    </span>
                    <div className="max-h-[120px] overflow-y-auto pr-1 text-[10px] space-y-1 font-mono text-text-secondary dark:text-zinc-400 custom-scrollbar">
                      {csvValidationLogs.map((log, index) => (
                        <div key={index} className="flex gap-1.5 items-start">
                          <span className="text-danger-500">•</span>
                          <span>{log}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-4 border-t border-border-theme mt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowAddModal(false);
                      setBulkError('');
                      setBulkSuccess('');
                      setCsvValidationLogs([]);
                    }}
                    className="w-full py-2 text-xs"
                  >
                    Close
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Employee Modal Overlay */}
      {editingEmployee && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-bg-card border border-border-theme dark:border-zinc-800 rounded-2xl p-6 max-w-lg w-full relative shadow-2xl space-y-4 animate-scaleUp text-left max-h-[95vh] overflow-y-auto custom-scrollbar">
            <div className="flex justify-between items-center border-b border-border-theme pb-2.5">
              <h3 className="text-sm font-bold text-text-primary">Edit Employee Details</h3>
              <button
                type="button"
                onClick={() => {
                  setEditingEmployee(null);
                  setEditErrors({});
                }}
                className="text-text-muted hover:text-text-primary transition-colors font-bold text-base"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditEmployee} className="space-y-3">
              <Input
                type="text"
                label="Full Name"
                placeholder="e.g. John Doe"
                value={editingEmployee.fullName}
                onChange={(e) => setEditingEmployee({ ...editingEmployee, fullName: e.target.value })}
                error={editErrors.fullName}
                required
                className="py-1.5 text-xs rounded-lg"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Input
                  type="tel"
                  label="WhatsApp Number"
                  placeholder="e.g. +14155552678"
                  value={editingEmployee.whatsappNumber}
                  onChange={(e) => {
                    const val = e.target.value;
                    let cleaned = val.replace(/[^\d+]/g, '');
                    if (cleaned.includes('+')) {
                      cleaned = '+' + cleaned.replace(/\+/g, '');
                    }
                    if (cleaned.startsWith('0')) {
                      cleaned = cleaned.substring(1);
                    } else if (cleaned.startsWith('+0')) {
                      cleaned = '+' + cleaned.substring(2);
                    }
                    setEditingEmployee({ ...editingEmployee, whatsappNumber: cleaned });
                    setEditErrors({ ...editErrors, whatsappNumber: '' });
                  }}
                  error={editErrors.whatsappNumber}
                  required
                  className="py-1.5 text-xs rounded-lg"
                />

                <Input
                  type="text"
                  label="Job profile"
                  placeholder="e.g. Sales Representative"
                  value={editingEmployee.role}
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, role: e.target.value })}
                  error={editErrors.role}
                  required
                  className="py-1.5 text-xs rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Input
                  type="text"
                  label="Department"
                  placeholder="e.g. Sales"
                  value={editingEmployee.department || ''}
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, department: e.target.value })}
                  className="py-1.5 text-xs rounded-lg"
                />

                <Input
                  type="text"
                  label="Employee ID"
                  placeholder="e.g. GS-001"
                  value={editingEmployee.employeeId || ''}
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, employeeId: e.target.value })}
                  className="py-1.5 text-xs rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Input
                  type="email"
                  label="Email Address"
                  placeholder="e.g. john@globalsolutions.com"
                  value={editingEmployee.email || ''}
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, email: e.target.value })}
                  error={editErrors.email}
                  className="py-1.5 text-xs rounded-lg"
                />

                <Input
                  type="date"
                  label="Joining Date"
                  placeholder="e.g. 2026-06-22"
                  value={editingEmployee.joiningDate || ''}
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, joiningDate: e.target.value })}
                  className="py-1.5 text-xs rounded-lg font-sans"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Select
                  label="Employment Type"
                  value={editingEmployee.employmentType}
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, employmentType: e.target.value as Employee['employmentType'] })}
                  options={EMPLOYMENT_TYPES.map((t) => ({ value: t, label: t }))}
                  required
                  className="py-1.5 text-xs rounded-lg"
                />

                <Select
                  label="Reporting Manager"
                  value={editingEmployee.reportingManager || ''}
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, reportingManager: e.target.value })}
                  options={employees.filter((emp) => emp.id !== editingEmployee.id).map((e) => ({ value: e.id, label: `${e.fullName} (${e.role})` }))}
                  placeholder="Select Manager"
                  className="py-1.5 text-xs rounded-lg"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="space-y-1">
                  <span className="block text-sm font-medium text-text-secondary dark:text-zinc-300">
                    Role
                  </span>
                  <div className="flex gap-2">
                    <label className="flex items-center gap-1.5 text-xs cursor-pointer text-text-muted hover:text-text-primary">
                      <input
                        type="radio"
                        name="editAppRole"
                        checked={editingEmployee.appRole === 'Employee'}
                        onChange={() => setEditingEmployee({ ...editingEmployee, appRole: 'Employee' })}
                        className="text-primary-600 focus:ring-primary-500"
                      />
                      Employee
                    </label>
                    <label className="flex items-center gap-1.5 text-xs cursor-pointer text-text-muted hover:text-text-primary">
                      <input
                        type="radio"
                        name="editAppRole"
                        checked={editingEmployee.appRole === 'Manager'}
                        onChange={() => setEditingEmployee({ ...editingEmployee, appRole: 'Manager' })}
                        className="text-primary-600 focus:ring-primary-500"
                      />
                      Manager
                    </label>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span className="text-sm font-medium text-text-secondary dark:text-zinc-300">
                    Active Status
                  </span>
                  <Switch
                    checked={editingEmployee.isActive}
                    onChange={(val) => setEditingEmployee({ ...editingEmployee, isActive: val })}
                    size="sm"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-border-theme mt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingEmployee(null);
                    setEditErrors({});
                  }}
                  className="flex-1 py-2 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1 py-2 text-xs"
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Onboarding Modal Overlay */}
      {isProfileIncomplete && (
        <div className="fixed inset-0 bg-black/25 backdrop-blur-[20px] z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-bg-card border border-border-theme dark:border-zinc-800 rounded-3xl p-5 sm:p-7 md:p-8 max-w-2xl w-full relative shadow-2xl space-y-6 text-left my-4 sm:my-8 animate-scaleUp max-h-[92vh] overflow-y-auto custom-scrollbar">

            {/* Modal Header */}
            <div className="flex items-center gap-3 sm:gap-4 border-b border-border-theme pb-4">
              <Logo className="w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0 animate-pulse text-primary-500" />
              <div className="text-left flex-1">
                <h2 className="text-base sm:text-lg font-bold leading-none text-text-primary">Welcome to oowl.in Bot Console!</h2>
                <p className="text-[11px] sm:text-xs text-text-muted mt-1">Let's complete your organization onboarding setup in 4 easy steps.</p>
              </div>
            </div>

            {/* Stepper Indicators */}
            <div className="grid grid-cols-4 gap-1 sm:gap-2 text-center text-[9px] sm:text-xs font-bold text-text-muted border-b border-border-theme/40 pb-px">
              <div className={`pb-2 border-b-2 transition-colors ${onboardStep >= 1 ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent'}`}>
                1. Profile
              </div>
              <div className={`pb-2 border-b-2 transition-colors ${onboardStep >= 2 ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent'}`}>
                2. Contact
              </div>
              <div className={`pb-2 border-b-2 transition-colors ${onboardStep >= 3 ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent'}`}>
                3. Team Setup
              </div>
              <div className={`pb-2 border-b-2 transition-colors ${onboardStep >= 4 ? 'border-primary-500 text-primary-600 dark:text-primary-400' : 'border-transparent'}`}>
                4. Operating Hours
              </div>
            </div>

            {/* Step Contents */}
            <div className="space-y-4 py-1 min-h-[220px]">

              {/* STEP 1: ORGANIZATION PROFILE */}
              {onboardStep === 1 && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="text-left space-y-1">
                    <h3 className="text-sm font-bold text-text-primary">💼 Company Profile Details</h3>
                    <p className="text-xs text-text-muted">Tell us about your business domain and location.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      type="text"
                      label="Business Name"
                      placeholder="e.g. Global Solutions LLC"
                      value={onboardBusinessName}
                      onChange={(e) => {
                        setOnboardBusinessName(e.target.value);
                        if (onboardErrors.businessName) setOnboardErrors({ ...onboardErrors, businessName: '' });
                      }}
                      error={onboardErrors.businessName}
                      required
                      className="text-xs py-1.5"
                    />
                    <Select
                      label="Business Type"
                      value={onboardBusinessType}
                      onChange={(e) => {
                        setOnboardBusinessType(e.target.value);
                        if (onboardErrors.businessType) setOnboardErrors({ ...onboardErrors, businessType: '' });
                      }}
                      error={onboardErrors.businessType}
                      options={[
                        { value: '', label: 'Select Domain' },
                        { value: 'Software & IT Services', label: 'Software & IT Services' },
                        { value: 'Retail & E-commerce', label: 'Retail & E-commerce' },
                        { value: 'Education & Training', label: 'Education & Training' },
                        { value: 'Healthcare & Wellness', label: 'Healthcare & Wellness' },
                        { value: 'Consulting & Professional Services', label: 'Consulting & Professional Services' },
                        { value: 'Manufacturing & Logistics', label: 'Manufacturing & Logistics' },
                        { value: 'Other', label: 'Other Domain' },
                      ]}
                      required
                      className="text-xs py-1.5"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select
                      label="Country"
                      value={onboardCountryCode}
                      onChange={(e) => {
                        const newCode = e.target.value;
                        setOnboardCountryCode(newCode);
                        setOnboardStateCode('');
                        setOnboardCity('');
                      }}
                      options={Country.getAllCountries().map(c => ({
                        value: c.isoCode,
                        label: c.name
                      }))}
                      required
                      className="text-xs py-1.5"
                    />
                    {State.getStatesOfCountry(onboardCountryCode).length > 0 ? (
                      <Select
                        label="State"
                        value={onboardStateCode}
                        onChange={(e) => {
                          const newCode = e.target.value;
                          setOnboardStateCode(newCode);
                          setOnboardCity('');
                          if (onboardErrors.state) setOnboardErrors({ ...onboardErrors, state: '' });
                        }}
                        options={[
                          { value: '', label: 'Select State' },
                          ...State.getStatesOfCountry(onboardCountryCode).map(s => ({
                            value: s.isoCode,
                            label: s.name
                          }))
                        ]}
                        error={onboardErrors.state}
                        required
                        className="text-xs py-1.5"
                      />
                    ) : (
                      <div className="hidden sm:block" />
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5 w-full">
                      <label className="block text-sm font-medium text-text-secondary dark:text-zinc-300">
                        City <span className="text-danger-500">*</span>
                      </label>
                      <input
                        list="onboard-cities-list"
                        type="text"
                        placeholder={onboardStateCode ? "e.g. San Francisco" : "e.g. Select Country & State first"}
                        value={onboardCity}
                        onChange={(e) => {
                          setOnboardCity(e.target.value);
                          if (onboardErrors.city) setOnboardErrors({ ...onboardErrors, city: '' });
                        }}
                        disabled={!onboardCountryCode || (State.getStatesOfCountry(onboardCountryCode).length > 0 && !onboardStateCode)}
                        className={`w-full px-4 py-2.5 rounded-xl border bg-bg-input dark:bg-zinc-950/30 text-text-primary dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-600 transition-all text-sm ${onboardErrors.city
                          ? 'border-danger-500 dark:border-danger-500/70 focus:ring-danger-500/20 focus:border-danger-600'
                          : 'border-border-theme dark:border-zinc-800'
                          } text-xs py-1.5 disabled:opacity-50 disabled:cursor-not-allowed`}
                        required
                      />
                      <datalist id="onboard-cities-list">
                        {((onboardStateCode
                          ? City.getCitiesOfState(onboardCountryCode, onboardStateCode)
                          : City.getCitiesOfCountry(onboardCountryCode)
                        ) || []).slice(0, 1000).map((city, idx) => (
                          <option key={`${city.name}-${idx}`} value={city.name} />
                        ))}
                      </datalist>
                      {onboardErrors.city && (
                        <p className="text-xs text-danger-500 mt-1">{onboardErrors.city}</p>
                      )}
                    </div>

                    <Select
                      label="Estimated Team Size"
                      value={onboardEmployeeCount}
                      onChange={(e) => setOnboardEmployeeCount(e.target.value)}
                      options={[
                        { value: '1-5 employees', label: '1-5 employees' },
                        { value: '6-20 employees', label: '6-20 employees' },
                        { value: '21-100 employees', label: '21-100 employees' },
                        { value: '100+ employees', label: '100+ employees' },
                      ]}
                      className="text-xs py-1.5"
                    />
                  </div>
                </div>
              )}

              {/* STEP 2: ADMIN CONTACT DETAILS */}
              {onboardStep === 2 && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="text-left space-y-1">
                    <h3 className="text-sm font-bold text-text-primary">📧 Administrative Contact</h3>
                    <p className="text-xs text-text-muted">Enter administrative contact details to receive active system notifications.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      type="text"
                      label="Administrator Full Name"
                      placeholder="e.g. Alex Jones"
                      value={onboardAdminFullName}
                      onChange={(e) => {
                        setOnboardAdminFullName(e.target.value);
                        if (onboardErrors.adminFullName) setOnboardErrors({ ...onboardErrors, adminFullName: '' });
                      }}
                      error={onboardErrors.adminFullName}
                      required
                      className="text-xs py-1.5"
                    />
                    <Input
                      type="tel"
                      label="WhatsApp Verified Number"
                      value={data?.credentials?.whatsappNumber || ''}
                      disabled
                      className="opacity-75 cursor-not-allowed text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      type="email"
                      label="Administrator Email"
                      placeholder="e.g. admin@yourdomain.com"
                      value={onboardAdminEmail}
                      onChange={(e) => {
                        setOnboardAdminEmail(e.target.value);
                        if (onboardErrors.adminEmail) setOnboardErrors({ ...onboardErrors, adminEmail: '' });
                      }}
                      error={onboardErrors.adminEmail}
                      required
                      className="text-xs py-1.5"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: INITIAL TEAM MEMBERS SETUP */}
              {onboardStep === 3 && (
                <div className="space-y-4 animate-fadeIn text-left">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-text-primary">👥 Team Directory & Channels Setup</h3>
                    <p className="text-xs text-text-muted">Register at least one employee/agent. The dashboard rules, reports, and monitors rely on team records to simulate live chat routing.</p>
                  </div>

                  {/* Tabs inside Step 3 */}
                  <div className="flex bg-zinc-100 dark:bg-zinc-950 p-1 rounded-xl w-full">
                    <button
                      type="button"
                      onClick={() => {
                        setOnboardEmployeeTab('manual');
                        setOnboardBulkError('');
                        setOnboardBulkSuccess('');
                        setOnboardCsvValidationLogs([]);
                      }}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${onboardEmployeeTab === 'manual'
                        ? 'bg-white dark:bg-zinc-900 text-primary-600 dark:text-primary-400 shadow-sm border-0'
                        : 'text-text-muted hover:text-text-primary border-0 bg-transparent'
                        }`}
                    >
                      Manual Entry
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOnboardEmployeeTab('bulk');
                        setOnboardBulkError('');
                        setOnboardBulkSuccess('');
                        setOnboardCsvValidationLogs([]);
                      }}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${onboardEmployeeTab === 'bulk'
                        ? 'bg-white dark:bg-zinc-900 text-primary-600 dark:text-primary-400 shadow-sm border-0'
                        : 'text-text-muted hover:text-text-primary border-0 bg-transparent'
                        }`}
                    >
                      Bulk Upload (CSV)
                    </button>
                  </div>

                  {/* Tab 1: Manual Employee Entry */}
                  {onboardEmployeeTab === 'manual' && (
                    <div className="p-4 bg-zinc-50 dark:bg-zinc-950/20 border border-border-theme dark:border-zinc-850 rounded-2xl space-y-3">
                      <span className="block text-xs font-bold text-text-primary">Add Team Member Details</span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Input
                          type="text"
                          label="Full Name"
                          placeholder="e.g. John Doe"
                          value={onboardNewEmp.fullName}
                          onChange={(e) => setOnboardNewEmp({ ...onboardNewEmp, fullName: e.target.value })}
                          className="text-xs py-1.5"
                        />
                        <Input
                          type="tel"
                          label="WhatsApp Number"
                          placeholder="e.g. +14155552678"
                          value={onboardNewEmp.whatsappNumber}
                          onChange={(e) => {
                            const val = e.target.value;
                            let cleaned = val.replace(/[^\d+]/g, '');
                            if (cleaned.includes('+')) {
                              cleaned = '+' + cleaned.replace(/\+/g, '');
                            }
                            setOnboardNewEmp({ ...onboardNewEmp, whatsappNumber: cleaned });
                          }}
                          className="text-xs py-1.5"
                        />
                        <Input
                          type="text"
                          label="Job profile"
                          placeholder="e.g. Sales Representative"
                          value={onboardNewEmp.role}
                          onChange={(e) => setOnboardNewEmp({ ...onboardNewEmp, role: e.target.value })}
                          className="text-xs py-1.5"
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <div className="space-y-1">
                          <span className="block text-sm font-medium text-text-secondary dark:text-zinc-300 text-left">
                            Role
                          </span>
                          <div className="flex gap-4">
                            <label className="flex items-center gap-1.5 text-xs cursor-pointer text-text-muted hover:text-text-primary">
                              <input
                                type="radio"
                                name="onboardAppRole"
                                checked={onboardNewEmp.appRole === 'Employee'}
                                onChange={() => setOnboardNewEmp({ ...onboardNewEmp, appRole: 'Employee' })}
                                className="text-primary-600 focus:ring-primary-500"
                              />
                              Employee
                            </label>
                            <label className="flex items-center gap-1.5 text-xs cursor-pointer text-text-muted hover:text-text-primary">
                              <input
                                type="radio"
                                name="onboardAppRole"
                                checked={onboardNewEmp.appRole === 'Manager'}
                                onChange={() => setOnboardNewEmp({ ...onboardNewEmp, appRole: 'Manager' })}
                                className="text-primary-600 focus:ring-primary-500"
                              />
                              Manager
                            </label>
                          </div>
                        </div>

                        <Button
                          type="button"
                          onClick={handleOnboardAddEmployee}
                          variant="primary"
                          className="py-1.5 px-4 text-xs font-semibold self-stretch sm:self-auto"
                        >
                          + Add Member
                        </Button>
                      </div>

                      {onboardEmpError && (
                        <p className="text-[11px] text-danger-500 font-semibold">{onboardEmpError}</p>
                      )}
                    </div>
                  )}

                  {/* Tab 2: Bulk CSV Upload */}
                  {onboardEmployeeTab === 'bulk' && (
                    <div className="space-y-3 py-1 animate-fadeIn">
                      <div className="text-center p-5 border-2 border-dashed border-border-theme dark:border-zinc-800 rounded-2xl bg-bg-input/20 hover:border-primary-500/50 transition-colors flex flex-col items-center justify-center gap-2">
                        <svg className="w-8 h-8 text-text-muted dark:text-zinc-550 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <div className="text-xs space-y-0.5">
                          <p className="font-semibold text-text-primary">
                            Upload Employee CSV File
                          </p>
                          <p className="text-[10px] text-text-muted">
                            Drag and drop file here, or click Choose File to browse
                          </p>
                        </div>

                        <input
                          type="file"
                          ref={onboardFileInputRef}
                          onChange={handleOnboardFileUpload}
                          accept=".csv"
                          className="hidden"
                        />

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onboardFileInputRef.current?.click()}
                          className="px-3.5 py-1.5 text-xs font-semibold"
                        >
                          Choose File
                        </Button>
                      </div>

                      {/* Template Download */}
                      <div className="p-3 bg-bg-input/30 rounded-xl flex items-center justify-between border border-border-theme/60 text-xs">
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          <div className="text-[11px] leading-tight text-left">
                            <p className="font-bold text-text-secondary">CSV Template File</p>
                            <p className="text-text-muted">Download formatting headers structure</p>
                          </div>
                        </div>

                        <a
                          href="/employee-template.csv"
                          download
                          className="px-2.5 py-1 bg-primary-50 hover:bg-primary-100 text-primary-600 dark:bg-primary-955/40 dark:hover:bg-primary-955/70 dark:text-primary-400 rounded-lg text-[10px] font-bold transition-colors"
                        >
                          Download
                        </a>
                      </div>

                      {/* Status alerts */}
                      {onboardBulkError && <Alert variant="danger">{onboardBulkError}</Alert>}
                      {onboardBulkSuccess && <Alert variant="success">{onboardBulkSuccess}</Alert>}

                      {/* Warning Logs */}
                      {onboardCsvValidationLogs.length > 0 && (
                        <div className="p-3 bg-danger-50/10 border border-danger-200/50 rounded-xl space-y-2 text-left">
                          <span className="block text-[11px] font-bold text-danger-600 dark:text-danger-400 uppercase tracking-wider">
                            Skipped CSV Rows (Validation Warnings)
                          </span>
                          <div className="max-h-[100px] overflow-y-auto pr-1 text-[10px] space-y-1 font-mono text-text-secondary dark:text-zinc-400 custom-scrollbar">
                            {onboardCsvValidationLogs.map((log, index) => (
                              <div key={index} className="flex gap-1.5 items-start">
                                <span className="text-danger-500">•</span>
                                <span>{log}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Added Employees List */}
                  <div className="space-y-2">
                    <span className="block text-xs font-bold text-text-secondary">Registered Team ({onboardEmployees.length})</span>

                    <div className="max-h-[140px] overflow-y-auto border border-border-theme/60 rounded-xl divide-y divide-border-theme/40 bg-zinc-50/20 custom-scrollbar">
                      {onboardEmployees.map((emp) => (
                        <div key={emp.id} className="p-2.5 flex items-center justify-between text-xs hover:bg-zinc-100/20">
                          <div className="text-left space-y-0.5">
                            <span className="font-bold text-text-primary">{emp.fullName}</span>
                            <span className="text-[10px] text-text-muted block">{emp.role} • {emp.whatsappNumber} • {emp.appRole}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleOnboardRemoveEmployee(emp.id)}
                            className="text-danger-500 hover:text-danger-600 hover:underline font-bold text-xs"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                      {onboardEmployees.length === 0 && (
                        <div className="p-4 text-center text-text-muted text-xs">
                          No team members added yet. Add manually or upload a CSV file above.
                        </div>
                      )}
                    </div>
                    {onboardErrors.employees && (
                      <p className="text-xs text-danger-500 font-bold">{onboardErrors.employees}</p>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 4: OPERATING HOURS & ALERT PREFERENCES */}
              {onboardStep === 4 && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="text-left space-y-1">
                    <h3 className="text-sm font-bold text-text-primary">🕒 Bot Operating Shift Hours & Preferences</h3>
                    <p className="text-xs text-text-muted">Define the day-wise operating hours, WhatsApp notifications, auto-logout timings, and attendance thresholds.</p>
                  </div>

                  {/* Day-Wise Operating Hours */}
                  <div className="border-b border-border-theme/40 pb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="text-left">
                      <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">Day-Wise Operating Hours</h4>
                      <p className="text-[10px] text-text-muted">Configure active shifts and hours for each day of the week. Mark days as closed to represent weekly offs.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const monday = onboardDaySchedules.find((s) => s.day === 'Monday');
                        if (monday) {
                          const updated = onboardDaySchedules.map((s) => ({
                            ...s,
                            openTime: monday.openTime,
                            closeTime: monday.closeTime,
                            isClosed: s.day === 'Monday' ? monday.isClosed : s.isClosed
                          }));
                          setOnboardDaySchedules(updated);
                          const { fullDay, halfDay } = calculateThresholdsForShift(monday.openTime, monday.closeTime);
                          setOnboardFullDayMinHours(fullDay);
                          setOnboardHalfDayMinHours(halfDay);
                        }
                      }}
                      className="text-[11px] px-3 py-1.5 bg-primary-500 hover:bg-primary-600 text-white dark:bg-primary-600 dark:hover:bg-primary-700 rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 self-start sm:self-center shadow-sm"
                      title="Apply Monday's operating hours to all other days"
                    >
                      <span>⚡ Apply to All</span>
                    </button>
                  </div>

                  <div className="max-h-[220px] overflow-y-auto space-y-2.5 pr-1.5 custom-scrollbar">
                    {onboardDaySchedules.map((schedule, idx) => (
                      <div
                        key={schedule.day}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between p-2.5 border rounded-xl gap-3 transition-all ${
                          schedule.isClosed
                            ? 'border-border-theme bg-zinc-50/50 dark:bg-zinc-900/10 opacity-75'
                            : 'border-border-theme bg-bg-card'
                        }`}
                      >
                        {/* Day & Closed checkbox */}
                        <div className="flex items-center gap-4 w-full sm:w-1/3 text-left">
                          <span className="text-xs font-bold text-text-primary w-20">
                            {schedule.day}
                          </span>
                          <label className="flex items-center gap-2 text-xs font-medium text-text-secondary cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={schedule.isClosed}
                              onChange={(e) => {
                                const updated = [...onboardDaySchedules];
                                updated[idx] = { ...schedule, isClosed: e.target.checked };
                                setOnboardDaySchedules(updated);
                              }}
                              className="rounded border-zinc-300 dark:border-zinc-700 text-primary-500 focus:ring-primary-500 w-4 h-4 cursor-pointer"
                            />
                            Closed
                          </label>
                        </div>

                        {/* Open & Close Timings */}
                        <div className="flex items-center gap-3 w-full sm:w-2/3">
                          <div className="flex-1 text-left relative">
                            <span className="absolute left-2.5 top-[-6px] px-1 bg-bg-card text-[9px] font-medium text-text-muted z-10">Opens at</span>
                            <input
                              type="time"
                              value={schedule.openTime}
                              disabled={schedule.isClosed}
                              onChange={(e) => {
                                const updated = [...onboardDaySchedules];
                                updated[idx] = { ...schedule, openTime: e.target.value };
                                setOnboardDaySchedules(updated);
                                if (schedule.day === 'Monday') {
                                  const { fullDay, halfDay } = calculateThresholdsForShift(e.target.value, schedule.closeTime);
                                  setOnboardFullDayMinHours(fullDay);
                                  setOnboardHalfDayMinHours(halfDay);
                                }
                              }}
                              className="w-full text-xs font-sans font-medium bg-bg-input border border-border-theme rounded-lg py-1.5 px-2 text-text-primary disabled:opacity-50 disabled:cursor-not-allowed outline-none focus:border-primary-500"
                            />
                          </div>

                          <div className="flex-1 text-left relative">
                            <span className="absolute left-2.5 top-[-6px] px-1 bg-bg-card text-[9px] font-medium text-text-muted z-10">Closes at</span>
                            <input
                              type="time"
                              value={schedule.closeTime}
                              disabled={schedule.isClosed}
                              onChange={(e) => {
                                const updated = [...onboardDaySchedules];
                                updated[idx] = { ...schedule, closeTime: e.target.value };
                                setOnboardDaySchedules(updated);
                                if (schedule.day === 'Monday') {
                                  const { fullDay, halfDay } = calculateThresholdsForShift(schedule.openTime, e.target.value);
                                  setOnboardFullDayMinHours(fullDay);
                                  setOnboardHalfDayMinHours(halfDay);
                                }
                              }}
                              className="w-full text-xs font-sans font-medium bg-bg-input border border-border-theme rounded-lg py-1.5 px-2 text-text-primary disabled:opacity-50 disabled:cursor-not-allowed outline-none focus:border-primary-500"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Break Duration Limit */}
                  <div className="border-t border-border-theme/40 pt-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Input
                        type="number"
                        label="Break Duration Limit (minutes)"
                        placeholder="e.g. 60"
                        value={onboardBreakDuration}
                        onChange={(e) => setOnboardBreakDuration(parseInt(e.target.value) || 0)}
                        required
                        className="text-xs py-1.5"
                      />
                    </div>
                  </div>

                  {/* WhatsApp Notifications Routing */}
                  <div className="border-t border-border-theme/40 pt-3 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-zinc-50 dark:bg-zinc-950/20 rounded-2xl border border-border-theme">
                      <div className="space-y-0.5 text-left">
                        <span className="block text-xs font-bold text-text-primary">Enable Attendance WhatsApp Alerts</span>
                        <span className="block text-[10px] text-text-muted">Sends live notification cards automatically on WhatsApp.</span>
                      </div>
                      <Switch
                        checked={onboardAlertsEnabled}
                        onChange={(val) => setOnboardAlertsEnabled(val)}
                        size="sm"
                      />
                    </div>

                    {onboardAlertsEnabled && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-slideDown">
                        <Select
                          label="Send Alerts To"
                          value={onboardRecipient}
                          onChange={(e) => setOnboardRecipient(e.target.value as any)}
                          options={[
                            { value: 'admin', label: 'Admin Only' },
                            { value: 'manager', label: 'Reporting Manager Only' },
                            { value: 'both', label: 'Both Admin & Manager' },
                          ]}
                          className="text-xs py-1.5"
                        />
                      </div>
                    )}
                  </div>

                  {/* Auto Logout Settings */}
                  <div className="border-t border-border-theme/40 pt-3 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-zinc-50 dark:bg-zinc-950/20 rounded-2xl border border-border-theme">
                      <div className="space-y-0.5 text-left">
                        <span className="block text-xs font-bold text-text-primary">Enable Auto Logout</span>
                        <span className="block text-[10px] text-text-muted">Automatically log out employees at a specific time.</span>
                      </div>
                      <Switch
                        checked={onboardEnableAutoLogout}
                        onChange={(val) => setOnboardEnableAutoLogout(val)}
                        size="sm"
                      />
                    </div>

                    {onboardEnableAutoLogout && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-slideDown">
                        <Input
                          type="time"
                          label="Auto Logout Time"
                          value={onboardAutoLogoutTime}
                          onChange={(e) => setOnboardAutoLogoutTime(e.target.value)}
                          required={onboardEnableAutoLogout}
                          className="text-xs py-1.5"
                        />
                      </div>
                    )}
                  </div>

                  {/* Working Hours Thresholds */}
                  <div className="border-t border-border-theme/40 pt-3 space-y-3">
                    <span className="block text-xs font-bold text-text-secondary text-left">Working Hours Thresholds (Hours)</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <Input
                        type="number"
                        step="0.5"
                        min="0"
                        label="Full Day Threshold"
                        placeholder="e.g. 7.5"
                        value={onboardFullDayMinHours}
                        onChange={(e) => setOnboardFullDayMinHours(parseFloat(e.target.value) || 0)}
                        required
                        className="text-xs py-1.5"
                      />
                      <Input
                        type="number"
                        step="0.5"
                        min="0"
                        label="Short Leave Threshold"
                        placeholder="e.g. 5.5"
                        value={onboardShortLeaveMinHours}
                        onChange={(e) => setOnboardShortLeaveMinHours(parseFloat(e.target.value) || 0)}
                        required
                        className="text-xs py-1.5"
                      />
                      <Input
                        type="number"
                        step="0.5"
                        min="0"
                        label="Half Day Threshold"
                        placeholder="e.g. 3.5"
                        value={onboardHalfDayMinHours}
                        onChange={(e) => setOnboardHalfDayMinHours(parseFloat(e.target.value) || 0)}
                        required
                        className="text-xs py-1.5"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions Footer */}
            <div className="flex justify-between items-center pt-4 border-t border-border-theme">
              {onboardStep > 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleOnboardPrev}
                  className="py-2 px-5 text-xs font-bold"
                >
                  Back
                </Button>
              ) : (
                <div />
              )}

              {onboardStep < 4 ? (
                <Button
                  type="button"
                  variant="primary"
                  onClick={handleOnboardNext}
                  className="py-2 px-6 text-xs font-bold"
                  rightIcon={
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  }
                >
                  Continue
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  onClick={handleOnboardSubmit}
                  className="py-2 px-6 text-xs font-bold bg-secondary-600 hover:bg-secondary-700 text-white border-0"
                  rightIcon={
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  }
                >
                  Complete Onboarding
                </Button>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
