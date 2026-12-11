/**
 * HealthCare Plus - Unified Hospital Reservation & Clinical Dashboard Script
 * Supports Multi-Role Operations: Patient, Doctor, Admin
 */

document.addEventListener('DOMContentLoaded', () => {

  // =========================================================================
  // 1. STATE & MOCK DATABASE
  // =========================================================================

  // --- Dynamic Lab Reports & Persistent Messages Storage ---
  const defaultLabReports = [
    {
      id: 'LAB-9021',
      title: 'Comprehensive Metabolic & Lipid Panel',
      date: '2026-08-18',
      doctor: 'Dr. Sarah Jenkins, MD',
      patientName: 'Alex Morgan',
      patientId: 'HC-88291',
      patientInfo: '34 / Male',
      specimen: 'Serum / Venous Blood',
      status: 'Reviewed & Signed',
      flag: 'Normal Range',
      notes: 'Analytes reflect optimal metabolic regulation and normal cardiac biomarker profile. Continue standard preventive care.',
      details: [
        { test: 'Total Cholesterol', result: '172 mg/dL', refRange: '< 200 mg/dL', status: 'Normal' },
        { test: 'HDL Cholesterol (Good)', result: '58 mg/dL', refRange: '> 40 mg/dL', status: 'Normal' },
        { test: 'LDL Cholesterol', result: '98 mg/dL', refRange: '< 100 mg/dL', status: 'Normal' },
        { test: 'Triglycerides', result: '110 mg/dL', refRange: '< 150 mg/dL', status: 'Normal' },
        { test: 'Fasting Blood Glucose', result: '92 mg/dL', refRange: '70 - 99 mg/dL', status: 'Normal' },
        { test: 'Serum Creatinine', result: '0.9 mg/dL', refRange: '0.6 - 1.2 mg/dL', status: 'Normal' }
      ]
    },
    {
      id: 'LAB-8812',
      title: 'Complete Blood Count (CBC with Diff)',
      date: '2026-08-10',
      doctor: 'Dr. Lisa Wong, MD',
      patientName: 'Alex Morgan',
      patientId: 'HC-88291',
      patientInfo: '34 / Male',
      specimen: 'Whole Blood (EDTA)',
      status: 'Reviewed & Signed',
      flag: 'Normal Range',
      notes: 'Hemogram indices well preserved with adequate thrombocyte count and physiological leukogram.',
      details: [
        { test: 'White Blood Cell (WBC)', result: '6.4 x10^3/uL', refRange: '4.5 - 11.0', status: 'Normal' },
        { test: 'Red Blood Cell (RBC)', result: '4.85 x10^6/uL', refRange: '4.30 - 5.90', status: 'Normal' },
        { test: 'Hemoglobin', result: '15.1 g/dL', refRange: '13.5 - 17.5', status: 'Normal' },
        { test: 'Platelets', result: '240 x10^3/uL', refRange: '150 - 450', status: 'Normal' }
      ]
    },
    {
      id: 'LAB-7901',
      title: '12-Lead Diagnostic Electrocardiogram (ECG)',
      date: '2026-07-22',
      doctor: 'Dr. Sarah Jenkins, MD',
      patientName: 'Alex Morgan',
      patientId: 'HC-88291',
      patientInfo: '34 / Male',
      specimen: 'Non-Invasive Electrophysiology',
      status: 'Reviewed & Signed',
      flag: 'Normal Sinus Rhythm',
      notes: 'Normal sinus rhythm, normal axis, no ST-T segment deviations or ischemic changes.',
      details: [
        { test: 'Heart Rate', result: '70 bpm', refRange: '60 - 100 bpm', status: 'Normal' },
        { test: 'PR Interval', result: '152 ms', refRange: '120 - 200 ms', status: 'Normal' },
        { test: 'QRS Duration', result: '88 ms', refRange: '80 - 120 ms', status: 'Normal' },
        { test: 'QT / QTc', result: '390 / 420 ms', refRange: '< 450 ms', status: 'Normal' }
      ]
    }
  ];

  function loadSavedLabReports() {
    try {
      const saved = localStorage.getItem('healthcare_lab_reports');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error loading saved lab reports', e);
    }
    return defaultLabReports;
  }

  const defaultMessages = [
    {
      id: 1,
      sender: 'doctor',
      senderName: 'Dr. Sarah Jenkins, MD',
      patientId: 'HC-88291',
      text: 'Hello Alex! I reviewed your latest Comprehensive Metabolic Panel results. Everything looks very stable, and your lipid levels have improved on the Atorvastatin regimen.',
      time: 'Today, 10:15 AM'
    },
    {
      id: 2,
      sender: 'patient',
      senderName: 'Alex Morgan',
      patientId: 'HC-88291',
      text: "Thank you Dr. Jenkins! I've been feeling great. Should I continue with the same dosage until our in-person visit on Tuesday?",
      time: 'Today, 10:18 AM'
    },
    {
      id: 3,
      sender: 'doctor',
      senderName: 'Dr. Sarah Jenkins, MD',
      patientId: 'HC-88291',
      text: "Yes, please continue the exact same schedule. We'll do a quick physical check and BP confirmation in the clinic.",
      time: 'Today, 10:20 AM'
    }
  ];

  function loadSavedMessages() {
    try {
      const saved = localStorage.getItem('healthcare_chat_messages');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error loading saved messages', e);
    }
    return defaultMessages;
  }

  const javaSessionRole = (window.JAVA_EE_SESSION && window.JAVA_EE_SESSION.role) ? window.JAVA_EE_SESSION.role.toLowerCase() : null;
  const initialRole = (javaSessionRole === 'doctor' || javaSessionRole === 'admin') ? javaSessionRole : 'patient';
  const initialSubtab = initialRole === 'doctor' ? 'clinical-hub' : initialRole === 'admin' ? 'operations' : 'overview';

  const state = {
    currentRole: initialRole, // 'patient' | 'doctor' | 'admin'
    currentSubtab: initialSubtab,
    theme: localStorage.getItem('healthcare_theme') || 'light',
    
    // User Profiles
    profiles: {
      patient: {
        name: (window.JAVA_EE_SESSION && window.JAVA_EE_SESSION.role === 'patient' && window.JAVA_EE_SESSION.fullName) ? window.JAVA_EE_SESSION.fullName : 'Alex Morgan',
        role: 'patient',
        id: 'HC-88291',
        title: 'Registered Patient',
        avatar: '👤',
        bloodGroup: 'O+',
        age: 34,
        primaryDoctor: 'Dr. Sarah Jenkins, MD',
        insurance: 'HealthGuard Platinum Plus (#HG-99201)'
      },
      doctor: {
        name: (window.JAVA_EE_SESSION && window.JAVA_EE_SESSION.role === 'doctor' && window.JAVA_EE_SESSION.fullName) ? window.JAVA_EE_SESSION.fullName : 'Dr. Sarah Jenkins, MD',
        role: 'doctor',
        id: 'DOC-40921',
        title: 'Lead Cardiologist & Clinical Director',
        avatar: '🩺',
        department: 'Cardiology Department',
        room: 'Room 304 - Heart Center',
        onDuty: true
      },
      admin: {
        name: (window.JAVA_EE_SESSION && window.JAVA_EE_SESSION.role === 'admin' && window.JAVA_EE_SESSION.fullName) ? window.JAVA_EE_SESSION.fullName : 'Director Marcus Vance',
        role: 'admin',
        id: 'ADM-1004',
        title: 'Hospital Operations Director',
        avatar: '🛡️',
        clearance: 'Level 5 Full Executive Access',
        facility: 'HealthCare Plus Central Hospital'
      }
    },

    // Appointments Data
    appointments: [
      {
        id: 'APT-101',
        patientName: 'Alex Morgan',
        patientId: 'HC-88291',
        doctorName: 'Dr. Sarah Jenkins (Cardiology)',
        department: 'Cardiology',
        date: '2026-08-25',
        time: '10:30 AM',
        type: 'In-Person Consultation',
        status: 'Confirmed',
        reason: 'Follow-up on Blood Pressure & ECG Review'
      },
      {
        id: 'APT-102',
        patientName: 'Alex Morgan',
        patientId: 'HC-88291',
        doctorName: 'Dr. Robert Chen (Neurology)',
        department: 'Neurology',
        date: '2026-09-02',
        time: '02:00 PM',
        type: 'Outpatient Specialist Consultation',
        status: 'Confirmed',
        reason: 'Routine Migraine & Sleep Evaluation'
      },
      {
        id: 'APT-103',
        patientName: 'Elena Rostova',
        patientId: 'HC-74129',
        doctorName: 'Dr. Sarah Jenkins (Cardiology)',
        department: 'Cardiology',
        date: '2026-08-23',
        time: '11:00 AM',
        type: 'In-Person Consultation',
        status: 'Waiting',
        reason: 'Palpitations & Exercise Intolerance'
      },
      {
        id: 'APT-104',
        patientName: 'David Kim',
        patientId: 'HC-63201',
        doctorName: 'Dr. Sarah Jenkins (Cardiology)',
        department: 'Cardiology',
        date: '2026-08-23',
        time: '11:45 AM',
        type: 'In-Person Consultation',
        status: 'Completed',
        reason: 'Post-Stent Placement 6-Month Review'
      }
    ],

    // Patient Vitals
    vitals: {
      bp: { value: '120/80', unit: 'mmHg', label: 'Blood Pressure', status: 'normal', icon: '❤️' },
      hr: { value: '72', unit: 'bpm', label: 'Heart Rate', status: 'normal', icon: '💓' },
      spo2: { value: '99', unit: '%', label: 'Oxygen Saturation', status: 'normal', icon: '🫁' },
      glucose: { value: '94', unit: 'mg/dL', label: 'Fasting Blood Sugar', status: 'normal', icon: '🩸' },
      weight: { value: '68.5', unit: 'kg', label: 'Body Weight', status: 'normal', icon: '⚖️' },
      temp: { value: '98.6', unit: '°F', label: 'Body Temperature', status: 'normal', icon: '🌡️' }
    },

    // Lab Reports
    labReports: loadSavedLabReports(),
    messages: loadSavedMessages(),

    // Prescriptions
    prescriptions: [
      {
        id: 'RX-4001',
        medicine: 'Atorvastatin Calcium (Lipitor)',
        dosage: '20 mg',
        instructions: 'Take 1 tablet daily by mouth at bedtime',
        prescribedBy: 'Dr. Sarah Jenkins, MD',
        refillsRemaining: 3,
        status: 'Active',
        daysLeft: 22
      },
      {
        id: 'RX-4002',
        medicine: 'Lisinopril Tablets',
        dosage: '10 mg',
        instructions: 'Take 1 tablet daily in the morning with water',
        prescribedBy: 'Dr. Sarah Jenkins, MD',
        refillsRemaining: 2,
        status: 'Active',
        daysLeft: 14
      },
      {
        id: 'RX-4003',
        medicine: 'Vitamin D3 Ergocalciferol',
        dosage: '2,000 IU',
        instructions: 'Take 1 softgel daily with breakfast',
        prescribedBy: 'Dr. Lisa Wong, MD',
        refillsRemaining: 5,
        status: 'Active',
        daysLeft: 45
      }
    ],

    // Doctors Catalog
    doctors: [
      {
        name: 'Dr. Sarah Jenkins, MD',
        department: 'Cardiology',
        role: 'Cardiology Lead & Heart Specialist',
        rating: '4.9 ★ (184 reviews)',
        experience: '16 Years Experience',
        fee: '$120 / Visit',
        avatar: '🩺',
        room: 'Room 304 - Heart Center',
        availability: 'Mon - Fri (09:00 AM - 04:00 PM)'
      },
      {
        name: 'Dr. Robert Chen, MD',
        department: 'Neurology',
        role: 'Chief of Neurological Sciences',
        rating: '4.8 ★ (142 reviews)',
        experience: '14 Years Experience',
        fee: '$135 / Visit',
        avatar: '🧠',
        room: 'Room 410 - Neuro Center',
        availability: 'Tue - Sat (10:00 AM - 05:00 PM)'
      },
      {
        name: 'Dr. Emily Patel, MD',
        department: 'Pediatrics',
        role: 'Pediatric Consultant & Child Health',
        rating: '5.0 ★ (210 reviews)',
        experience: '12 Years Experience',
        fee: '$95 / Visit',
        avatar: '🧸',
        room: 'Room 201 - Children Wing',
        availability: 'Mon - Fri (08:30 AM - 03:30 PM)'
      },
      {
        name: 'Dr. Michael Reynolds, MD',
        department: 'Orthopedics',
        role: 'Orthopedic Surgeon & Sports Medicine',
        rating: '4.9 ★ (165 reviews)',
        experience: '18 Years Experience',
        fee: '$140 / Visit',
        avatar: '🦴',
        room: 'Room 105 - Ortho Wing',
        availability: 'Mon, Wed, Fri (09:00 AM - 05:00 PM)'
      },
      {
        name: 'Dr. Lisa Wong, MD',
        department: 'General Medicine',
        role: 'Internal Medicine & Preventive Care',
        rating: '4.9 ★ (230 reviews)',
        experience: '15 Years Experience',
        fee: '$85 / Visit',
        avatar: '🩺',
        room: 'Room 102 - Outpatient Wing',
        availability: 'Mon - Sat (08:00 AM - 06:00 PM)'
      }
    ],

    // Invoices & Billing
    invoices: [
      {
        id: 'INV-2026-8941',
        service: 'Cardiology Specialist Consultation & ECG',
        date: '2026-08-18',
        billedAmount: '$280.00',
        insurancePaid: '$235.00',
        patientDue: '$45.00',
        status: 'Unpaid'
      },
      {
        id: 'INV-2026-7810',
        service: 'Comprehensive Metabolic & Lipid Diagnostic Panel',
        date: '2026-08-10',
        billedAmount: '$150.00',
        insurancePaid: '$150.00',
        patientDue: '$0.00',
        status: 'Paid'
      },
      {
        id: 'INV-2026-6429',
        service: 'Outpatient Prescription Medication Refill (30-day)',
        date: '2026-07-25',
        billedAmount: '$65.00',
        insurancePaid: '$55.00',
        patientDue: '$10.00',
        status: 'Paid'
      }
    ],

    // Hospital Wards & Beds (Admin)
    wards: [
      {
        name: 'Intensive Care Unit (ICU)',
        totalBeds: 8,
        occupiedBeds: 7,
        beds: [
          { number: 'ICU-1', status: 'occupied', patient: 'T. Becker (Crit)' },
          { number: 'ICU-2', status: 'occupied', patient: 'M. Gomez (Post-Op)' },
          { number: 'ICU-3', status: 'occupied', patient: 'R. Davis (Vent)' },
          { number: 'ICU-4', status: 'available', patient: 'Ready for Admit' },
          { number: 'ICU-5', status: 'occupied', patient: 'J. Smith (Cardiac)' },
          { number: 'ICU-6', status: 'occupied', patient: 'A. Larson (Trauma)' },
          { number: 'ICU-7', status: 'occupied', patient: 'S. Patel (Neuro)' },
          { number: 'ICU-8', status: 'occupied', patient: 'H. Lee (Post-Op)' }
        ]
      },
      {
        name: 'Emergency Care & Trauma Center',
        totalBeds: 8,
        occupiedBeds: 6,
        beds: [
          { number: 'ER-1', status: 'occupied', patient: 'Acute Triage' },
          { number: 'ER-2', status: 'occupied', patient: 'Chest Pain Eval' },
          { number: 'ER-3', status: 'available', patient: 'Open' },
          { number: 'ER-4', status: 'occupied', patient: 'Fracture Care' },
          { number: 'ER-5', status: 'occupied', patient: 'Observation' },
          { number: 'ER-6', status: 'available', patient: 'Open' },
          { number: 'ER-7', status: 'occupied', patient: 'Asthma Exacerbation' },
          { number: 'ER-8', status: 'occupied', patient: 'Dehydration IV' }
        ]
      },
      {
        name: 'Cardiology & Heart Recovery Ward',
        totalBeds: 8,
        occupiedBeds: 5,
        beds: [
          { number: 'CRD-1', status: 'occupied', patient: 'Post-Cath 24h' },
          { number: 'CRD-2', status: 'available', patient: 'Sanitized' },
          { number: 'CRD-3', status: 'occupied', patient: 'Telemetry Monitor' },
          { number: 'CRD-4', status: 'occupied', patient: 'Arrhythmia Care' },
          { number: 'CRD-5', status: 'maintenance', patient: 'Deep Clean' },
          { number: 'CRD-6', status: 'occupied', patient: 'Heart Failure' },
          { number: 'CRD-7', status: 'available', patient: 'Open' },
          { number: 'CRD-8', status: 'occupied', patient: 'Valve Repair Post' }
        ]
      },
      {
        name: 'General Medical-Surgical Ward A',
        totalBeds: 8,
        occupiedBeds: 4,
        beds: [
          { number: 'GEN-1', status: 'occupied', patient: 'Appendectomy Post' },
          { number: 'GEN-2', status: 'available', patient: 'Open' },
          { number: 'GEN-3', status: 'occupied', patient: 'Pneumonia IV' },
          { number: 'GEN-4', status: 'available', patient: 'Open' },
          { number: 'GEN-5', status: 'occupied', patient: 'Knee Arthroplasty' },
          { number: 'GEN-6', status: 'occupied', patient: 'Cellulitis Care' },
          { number: 'GEN-7', status: 'available', patient: 'Open' },
          { number: 'GEN-8', status: 'available', patient: 'Open' }
        ]
      }
    ],

    // Hospital Staff Roster (Admin)
    staffList: [
      { id: 'STF-101', name: 'Dr. Sarah Jenkins, MD', role: 'Doctor', dept: 'Cardiology', license: 'MED-40921', status: 'Active (On-Duty)' },
      { id: 'STF-102', name: 'Dr. Robert Chen, MD', role: 'Doctor', dept: 'Neurology', license: 'MED-38190', status: 'Active' },
      { id: 'STF-103', name: 'Dr. Emily Patel, MD', role: 'Doctor', dept: 'Pediatrics', license: 'MED-44210', status: 'Active' },
      { id: 'STF-104', name: 'Dr. Michael Reynolds, MD', role: 'Surgeon', dept: 'Orthopedics', license: 'MED-29481', status: 'In Surgery' },
      { id: 'STF-105', name: 'Nurse Rachel Green, BSN', role: 'Nurse', dept: 'Emergency Room', license: 'RN-88319', status: 'Active (On-Duty)' },
      { id: 'STF-106', name: 'Nurse David Miller, RN', role: 'Nurse', dept: 'ICU', license: 'RN-77120', status: 'Active (On-Duty)' },
      { id: 'STF-107', name: 'Director Marcus Vance', role: 'Admin Staff', dept: 'Executive Operations', license: 'ADM-1004', status: 'Active' }
    ],

    // Notifications
    notifications: [
      { id: 1, icon: '📅', title: 'Upcoming Cardiology Appointment', desc: 'In-person checkup with Dr. Sarah Jenkins on Aug 25 at 10:30 AM.', time: '10 min ago', unread: true },
      { id: 2, icon: '🔬', title: 'Diagnostic Lab Results Available', desc: 'Comprehensive Metabolic Panel has been reviewed and signed off.', time: '2 hours ago', unread: true },
      { id: 3, icon: '💊', title: 'Prescription Refill Ready', desc: 'Atorvastatin 20mg ready for pickup at Hospital Pharmacy.', time: '1 day ago', unread: false }
    ]
  };

  // =========================================================================
  // 2. DOM ELEMENTS CACHE
  // =========================================================================
  const sidebarNav = document.getElementById('sidebarNav');
  const mainContent = document.getElementById('mainContent');
  const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
  const appSidebar = document.getElementById('appSidebar');
  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const notificationsBtn = document.getElementById('notificationsBtn');
  const notificationsDropdown = document.getElementById('notificationsDropdown');
  const notificationsList = document.getElementById('notificationsList');
  const markAllReadBtn = document.getElementById('markAllReadBtn');
  const headerEmergencyBtn = document.getElementById('headerEmergencyBtn');
  const globalAlertBanner = document.getElementById('globalAlertBanner');
  const closeAlertBannerBtn = document.getElementById('closeAlertBannerBtn');
  const toastContainer = document.getElementById('toastContainer');

  // Role buttons
  const switchPatientBtn = document.getElementById('switchPatientBtn');
  const switchDoctorBtn = document.getElementById('switchDoctorBtn');
  const switchAdminBtn = document.getElementById('switchAdminBtn');

  // Header & Sidebar user elements
  const headerUserAvatar = document.getElementById('headerUserAvatar');
  const headerUserName = document.getElementById('headerUserName');
  const headerUserRoleBadge = document.getElementById('headerUserRoleBadge');
  const sidebarAvatar = document.getElementById('sidebarAvatar');
  const sidebarUserName = document.getElementById('sidebarUserName');
  const sidebarUserSub = document.getElementById('sidebarUserSub');
  const sidebarRolePill = document.getElementById('sidebarRolePill');
  const statusTickerText = document.getElementById('statusTickerText');

  // =========================================================================
  // 3. NAVIGATION CONFIGURATION FOR EACH ROLE
  // =========================================================================
  const roleNavTabs = {
    patient: [
      { id: 'overview', label: 'Health Hub Overview', icon: '📊', badge: 'Active' },
      { id: 'appointments', label: 'Appointments & Booking', icon: '📅', badge: '2 Upcoming' },
      { id: 'records', label: 'Medical & Lab Records', icon: '📁', badge: 'New Report' },
      { id: 'prescriptions', label: 'Prescriptions & Refills', icon: '💊', badge: '3 Active' },
      { id: 'doctors', label: 'Find Doctors Directory', icon: '👨‍⚕️', badge: '5 Specialists' },
      { id: 'billing', label: 'Billing & Insurance', icon: '💳', badge: '$45 Due' },
      { id: 'messages', label: 'Care Team Messaging', icon: '💬', badge: 'Active' }
    ],
    doctor: [
      { id: 'clinical-hub', label: 'Clinical Hub Overview', icon: '🩺', badge: '14 Patients' },
      { id: 'queue', label: 'Patient Queue & SOAP Notes', icon: '📋', badge: '3 Waiting' },
      { id: 'patients', label: 'My Patients Directory', icon: '👥', badge: '124 Total' },
      { id: 'lab-review', label: 'Lab Diagnostics Sign-off', icon: '🔬', badge: '2 Pending' },
      { id: 'schedule', label: 'Schedule & Clinic Slots', icon: '🗓️', badge: 'On-Duty' },
      { id: 'rx-approvals', label: 'E-Prescriptions & Refills', icon: '💊', badge: '1 Refill Req' },
      { id: 'referrals', label: 'Referrals & Consults', icon: '📞', badge: '1 New' }
    ],
    admin: [
      { id: 'executive-cockpit', label: 'Executive Operations Hub', icon: '🏢', badge: 'Live Pulse' },
      { id: 'staff', label: 'Staff & Doctor Roster', icon: '👥', badge: '42 On-Duty' },
      { id: 'wards', label: 'Wards & Bed Capacity', icon: '🏥', badge: '86% Occupied' },
      { id: 'master-schedule', label: 'Master Appointments Roster', icon: '📑', badge: 'All Depts' },
      { id: 'financials', label: 'Financials & Claims Pipeline', icon: '💰', badge: '$48.2k Today' },
      { id: 'inventory', label: 'Pharmacy & Supplies Stock', icon: '📦', badge: '2 Low' },
      { id: 'system-settings', label: 'Hospital Settings & Broadcast', icon: '⚙️', badge: 'Security L5' }
    ]
  };

  // =========================================================================
  // 4. INITIALIZATION & ROLE SWITCHING ENGINE
  // =========================================================================
  
  // 1. Sync authenticated user identity from Java EE or localStorage
  let authRole = 'patient';
  if (window.JAVA_EE_SESSION && window.JAVA_EE_SESSION.role) {
    authRole = window.JAVA_EE_SESSION.role.toLowerCase();
    if (state.profiles[authRole]) {
      if (window.JAVA_EE_SESSION.fullName) state.profiles[authRole].name = window.JAVA_EE_SESSION.fullName;
      else if (window.JAVA_EE_SESSION.username) state.profiles[authRole].name = window.JAVA_EE_SESSION.username;
      state.profiles[authRole].id = window.JAVA_EE_SESSION.username;
    }
  }

  const savedUserRaw = localStorage.getItem('healthcare_user');
  if (savedUserRaw) {
    try {
      const savedUser = JSON.parse(savedUserRaw);
      if (savedUser && savedUser.role) {
        if (!window.JAVA_EE_SESSION || !window.JAVA_EE_SESSION.role) {
          authRole = savedUser.role.toLowerCase();
        }
        const r = savedUser.role.toLowerCase();
        if (state.profiles[r]) {
          if (savedUser.name) state.profiles[r].name = savedUser.name;
          else if (savedUser.username) state.profiles[r].name = savedUser.username.charAt(0).toUpperCase() + savedUser.username.slice(1);
          if (savedUser.id) state.profiles[r].id = savedUser.id;
          if (savedUser.email) state.profiles[r].email = savedUser.email;
          if (savedUser.avatar) state.profiles[r].avatar = savedUser.avatar;
          if (savedUser.title) state.profiles[r].title = savedUser.title;
        }
      }
    } catch (e) {
      console.warn('Could not parse stored user profile:', e);
    }
  }

  // Enforce DOM role-switcher and admin button restrictions based on authenticated role (RBAC)
  function applyRoleSwitcherRBAC() {
    // Control DB & Users button visibility: Strictly visible to admin only
    const headerDbUsersBtn = document.getElementById('headerDbUsersBtn');
    if (headerDbUsersBtn) {
      if (authRole === 'admin') {
        headerDbUsersBtn.style.display = 'inline-flex';
      } else {
        headerDbUsersBtn.style.display = 'none';
      }
    }

    if (authRole === 'patient') {
      if (switchDoctorBtn) switchDoctorBtn.style.display = 'none';
      if (switchAdminBtn) switchAdminBtn.style.display = 'none';
    } else if (authRole === 'doctor') {
      if (switchAdminBtn) switchAdminBtn.style.display = 'none';
      if (switchDoctorBtn) switchDoctorBtn.style.display = 'none';
      if (switchPatientBtn) switchPatientBtn.style.display = 'none';
    } else if (authRole === 'admin') {
      if (switchPatientBtn) switchPatientBtn.style.display = 'none';
      if (switchDoctorBtn) switchDoctorBtn.style.display = 'none';
      if (switchAdminBtn) switchAdminBtn.style.display = 'none';
    }
  }
  applyRoleSwitcherRBAC();

  // Logout button handler (Dual Engine: Java EE Tomcat Servlet / HTML)
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      localStorage.removeItem('healthcare_user');
      localStorage.removeItem('healthcare_role');

      const isJsp = window.location.pathname.endsWith('.jsp') || 
                    window.location.port === '8080' || 
                    (window.JAVA_EE_SESSION && window.JAVA_EE_SESSION.sessionId);
      if (isJsp) {
        const path = window.location.pathname;
        const ctxEnd = path.indexOf('/', 1);
        const ctx = ctxEnd > 0 ? path.substring(0, ctxEnd) : '/healthcareplus';
        window.location.href = ctx + '/logout';
      } else {
        window.location.href = 'login.html?logout=true';
      }
    });
  }

  // Header Role switcher buttons
  if (switchPatientBtn) switchPatientBtn.addEventListener('click', () => setRole('patient', true));
  if (switchDoctorBtn) switchDoctorBtn.addEventListener('click', () => setRole('doctor', true));
  if (switchAdminBtn) switchAdminBtn.addEventListener('click', () => setRole('admin', true));

  // Check URL query parameters or active role
  const urlParams = new URLSearchParams(window.location.search);
  let requestedRole = urlParams.get('role') || authRole || localStorage.getItem('healthcare_role') || 'patient';
  requestedRole = requestedRole.toLowerCase();

  // If redirected with denied=true
  if (urlParams.get('denied') === 'true') {
    setTimeout(() => {
      showToast('Access Restricted', 'Your account does not have authorization to access that workstation.', 'danger');
    }, 400);
  }

  initTheme();
  setRole(requestedRole, false);

  function setRole(role, notify = false) {
    // RBAC Security Guard: Prevent unauthorized role switching
    if (authRole === 'patient' && role !== 'patient') {
      if (notify) {
        showToast('Access Denied', 'Clinical and Administrative workstations require authorized staff credentials.', 'danger');
      }
      role = 'patient';
    } else if (authRole === 'doctor' && role === 'admin') {
      if (notify) {
        showToast('Access Denied', 'Administrative console is restricted to Hospital Directors and IT Administrators.', 'danger');
      }
      role = 'doctor';
    }

    if (!state.profiles[role]) role = authRole || 'patient';
    state.currentRole = role;
    state.currentSubtab = roleNavTabs[role][0].id;
    localStorage.setItem('healthcare_role', role);

    // Update role switcher buttons in header
    if (switchPatientBtn) switchPatientBtn.classList.toggle('active', role === 'patient');
    if (switchDoctorBtn) switchDoctorBtn.classList.toggle('active', role === 'doctor');
    if (switchAdminBtn) switchAdminBtn.classList.toggle('active', role === 'admin');

    // Update floating switch pill & header mode switch link to preserve active role
    const modeSwitchHeader = document.querySelector('.mode-switch-btn');
    if (modeSwitchHeader) {
      const isJsp = window.location.pathname.endsWith('.jsp') || window.location.port === '8080';
      if (isJsp) {
        modeSwitchHeader.href = `http://localhost/Java%20Wp/dashboard.html?role=${role}`;
      } else {
        modeSwitchHeader.href = `http://localhost:8080/healthcareplus/dashboard.jsp?role=${role}`;
      }
    }

    // Update body theme classes
    document.body.className = `role-${role}`;

    // Update user identity in header and sidebar
    const profile = state.profiles[role];
    if (headerUserAvatar) headerUserAvatar.textContent = profile.avatar;
    if (headerUserName) headerUserName.textContent = profile.name;
    if (headerUserRoleBadge) headerUserRoleBadge.textContent = `${role.toUpperCase()} PORTAL`;

    if (sidebarAvatar) sidebarAvatar.textContent = profile.avatar;
    if (sidebarUserName) sidebarUserName.textContent = profile.name;
    if (sidebarUserSub) sidebarUserSub.textContent = `ID: ${profile.id}`;
    if (sidebarRolePill) sidebarRolePill.textContent = role.toUpperCase();

    // Update Ticker
    if (statusTickerText) {
      if (role === 'patient') {
        statusTickerText.textContent = `HealthCare Plus Central • Primary Care: ${profile.primaryDoctor} • Care Line Active`;
      } else if (role === 'doctor') {
        statusTickerText.textContent = `🩺 Clinical Hub • Room 304 • Status: ON DUTY • 3 Patients in Waiting Queue`;
      } else {
        statusTickerText.textContent = `🛡️ Executive Command • Hospital Bed Occupancy: 86% • 42 Doctors On Shift • Security: L5`;
      }
    }

    // Render Navigation and Content
    renderSidebarNav();
    renderActiveSubtabView();

    if (notify) {
      showToast('Portal Switched', `Active workspace switched to ${role.toUpperCase()} mode.`, 'success');
    }
  }

  // =========================================================================
  // 5. SIDEBAR NAVIGATION RENDERING
  // =========================================================================

  function renderSidebarNav() {
    if (!sidebarNav) return;
    const tabs = roleNavTabs[state.currentRole] || [];

    sidebarNav.innerHTML = tabs.map(tab => {
      const isActive = tab.id === state.currentSubtab;
      return `
        <button class="nav-tab-item ${isActive ? 'active' : ''}" data-tab-id="${tab.id}">
          <div class="nav-tab-left">
            <span class="nav-tab-icon">${tab.icon}</span>
            <span>${tab.label}</span>
          </div>
          ${tab.badge ? `<span class="nav-badge">${tab.badge}</span>` : ''}
        </button>
      `;
    }).join('');

    // Attach click listeners to tabs
    sidebarNav.querySelectorAll('.nav-tab-item').forEach(btn => {
      btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab-id');
        state.currentSubtab = tabId;
        renderSidebarNav();
        renderActiveSubtabView();
        // Close sidebar on mobile
        if (window.innerWidth <= 768 && appSidebar) {
          appSidebar.classList.remove('open');
        }
      });
    });
  }

  // =========================================================================
  // 6. MAIN CONTENT RENDERING ROUTER
  // =========================================================================

  function renderActiveSubtabView() {
    if (!mainContent) return;
    const role = state.currentRole;
    const subtab = state.currentSubtab;

    // PATIENT VIEWS
    if (role === 'patient') {
      switch (subtab) {
        case 'overview': renderPatientOverview(); break;
        case 'appointments': renderPatientAppointments(); break;
        case 'records': renderPatientMedicalRecords(); break;
        case 'prescriptions': renderPatientPrescriptions(); break;
        case 'doctors': renderPatientDoctorsCatalog(); break;
        case 'billing': renderPatientBilling(); break;
        case 'messages': renderPatientMessages(); break;
        default: renderPatientOverview();
      }
    } 
    // DOCTOR VIEWS
    else if (role === 'doctor') {
      switch (subtab) {
        case 'clinical-hub': renderDoctorClinicalHub(); break;
        case 'queue': renderDoctorPatientQueue(); break;
        case 'patients': renderDoctorPatientsDirectory(); break;
        case 'lab-review': renderDoctorLabReview(); break;
        case 'schedule': renderDoctorSchedule(); break;
        case 'rx-approvals': renderDoctorRxApprovals(); break;
        case 'referrals': renderDoctorReferrals(); break;
        default: renderDoctorClinicalHub();
      }
    } 
    // ADMIN VIEWS
    else if (role === 'admin') {
      switch (subtab) {
        case 'executive-cockpit': renderAdminExecutiveCockpit(); break;
        case 'staff': renderAdminStaffDirectory(); break;
        case 'wards': renderAdminWardsBedGrid(); break;
        case 'master-schedule': renderAdminMasterAppointments(); break;
        case 'financials': renderAdminFinancials(); break;
        case 'inventory': renderAdminPharmacyInventory(); break;
        case 'system-settings': renderAdminSystemSettings(); break;
        default: renderAdminExecutiveCockpit();
      }
    }
  }

  // =========================================================================
  // 7. PATIENT ROLE VIEWS
  // =========================================================================

  function renderPatientOverview() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>📊 Patient Health Hub</h2>
          <p>Welcome back, Alex! Here is your current medical summary and upcoming reservations.</p>
        </div>
        <div class="view-actions">
          <button class="btn-primary" id="openBookModalBtn">
            <span>📅</span> Book New Appointment
          </button>
        </div>
      </div>

      <!-- Quick Action Cards -->
      <div class="quick-actions-bar">
        <div class="quick-action-btn" id="qaBookDoctor">
          <div class="qa-icon">🩺</div>
          <div class="qa-text">
            <h5>Book Specialist</h5>
            <p>Choose doctor & time slot</p>
          </div>
        </div>
        <div class="quick-action-btn" id="qaRequestRefill">
          <div class="qa-icon">💊</div>
          <div class="qa-text">
            <h5>Request Refill</h5>
            <p>Active prescriptions</p>
          </div>
        </div>
        <div class="quick-action-btn" id="qaViewReports">
          <div class="qa-icon">🔬</div>
          <div class="qa-text">
            <h5>Lab Reports</h5>
            <p>1 New report ready</p>
          </div>
        </div>
        <div class="quick-action-btn" id="qaMessages">
          <div class="qa-icon">💬</div>
          <div class="qa-text">
            <h5>Care Team Chat</h5>
            <p>Direct doctor messaging</p>
          </div>
        </div>
        <div class="quick-action-btn" id="qaTelehealth">
          <div class="qa-icon">📹</div>
          <div class="qa-text">
            <h5>Telehealth Room</h5>
            <p>Encrypted HD consult</p>
          </div>
        </div>
      </div>

      <!-- Key Vitals Grid -->
      <div class="dashboard-card" style="margin-bottom: 24px;">
        <div class="card-header-row">
          <h3><span>❤️</span> Latest Clinical Vitals Summary (Synced with Clinic)</h3>
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="badge badge-confirmed" id="vitalsLastSyncedBadge">Live Telemetry</span>
            <button class="btn-primary btn-sm" id="openLogVitalsBtn" style="padding:6px 12px;font-size:12px;">➕ Record Vitals</button>
          </div>
        </div>
        <div class="vitals-grid">
          ${Object.values(state.vitals).map(v => `
            <div class="vital-card clickable-vital" style="cursor:pointer;" title="Click to log/update this vital telemetry">
              <div class="vital-icon">${v.icon}</div>
              <div class="vital-value">${v.value} <span style="font-size:11px;font-weight:600;">${v.unit}</span></div>
              <div class="vital-label">${v.label} ✎</div>
              <span class="vital-status ${v.status}">${v.status.toUpperCase()}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- 2-Column Section: Upcoming Appointments & Active Meds -->
      <div class="dashboard-grid-2">
        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>📅</span> Upcoming Hospital Reservations</h3>
            <a href="#" class="text-btn" id="viewAllAppointmentsLink">View All</a>
          </div>
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Doctor / Dept</th>
                  <th>Date & Time</th>
                  <th>Type</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${state.appointments.filter(a => a.patientName === 'Alex Morgan').map(a => `
                  <tr>
                    <td>
                      <strong>${a.doctorName}</strong><br>
                      <small style="color:var(--text-muted);">${a.department}</small>
                    </td>
                    <td>${a.date}<br><small>${a.time}</small></td>
                    <td><span class="badge ${a.type.includes('In-Person') ? 'badge-in-person' : 'badge-confirmed'}">${a.type.includes('In-Person') ? '🏥 In-Person' : '🩺 Clinical'}</span></td>
                    <td><span class="badge badge-confirmed">${a.status}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>💊</span> Current Medications</h3>
            <a href="#" class="text-btn" id="manageRxLink">Refills</a>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${state.prescriptions.map(rx => `
              <div style="background:var(--bg-surface-secondary);border:1px solid var(--border-color);border-radius:var(--radius-md);padding:12px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong>${rx.medicine}</strong>
                  <span class="badge badge-confirmed">${rx.dosage}</span>
                </div>
                <p style="font-size:12px;color:var(--text-secondary);margin:4px 0;">${rx.instructions}</p>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--text-muted);margin-top:6px;">
                  <span>Refills Left: <strong>${rx.refillsRemaining}</strong> • ${rx.daysLeft}d left</span>
                  <button class="btn-secondary btn-sm refill-direct-btn" data-med-name="${rx.medicine}" style="padding:3px 8px;font-size:11px;">⚡ 1-Click Refill</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    // Hook up interactive triggers
    const openBookBtn = document.getElementById('openBookModalBtn');
    if (openBookBtn) openBookBtn.addEventListener('click', () => openModal('modalBookAppointment'));

    const qaBook = document.getElementById('qaBookDoctor');
    if (qaBook) qaBook.addEventListener('click', () => openModal('modalBookAppointment'));

    const qaRefill = document.getElementById('qaRequestRefill');
    if (qaRefill) qaRefill.addEventListener('click', () => openModal('modalRequestRefill'));

    const qaReports = document.getElementById('qaViewReports');
    if (qaReports) qaReports.addEventListener('click', () => showLabReportModal(state.labReports[0]));

    const qaMessages = document.getElementById('qaMessages');
    if (qaMessages) qaMessages.addEventListener('click', () => {
      state.currentSubtab = 'messages';
      renderSidebarNav();
      renderActiveSubtabView();
    });

    const qaTelehealth = document.getElementById('qaTelehealth');
    if (qaTelehealth) qaTelehealth.addEventListener('click', () => openModal('modalTelehealthRoom'));

    const openLogVitalsBtn = document.getElementById('openLogVitalsBtn');
    if (openLogVitalsBtn) openLogVitalsBtn.addEventListener('click', () => openModal('modalLogVitals'));

    mainContent.querySelectorAll('.clickable-vital').forEach(el => {
      el.addEventListener('click', () => openModal('modalLogVitals'));
    });

    mainContent.querySelectorAll('.refill-direct-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const medName = btn.getAttribute('data-med-name');
        const rx = state.prescriptions.find(p => p.medicine === medName);
        if (rx && rx.refillsRemaining > 0) {
          rx.refillsRemaining--;
          showToast('Refill Transmitted', `Refill order for ${medName} sent to hospital pharmacy. ${rx.refillsRemaining} refills left.`, 'success');
          renderPatientOverview();
        } else {
          showToast('Refill Limit Reached', `No automated refills remaining for ${medName}. Clinical review required.`, 'warning');
        }
      });
    });

    const viewAllApt = document.getElementById('viewAllAppointmentsLink');
    if (viewAllApt) viewAllApt.addEventListener('click', (e) => {
      e.preventDefault();
      state.currentSubtab = 'appointments';
      renderSidebarNav();
      renderActiveSubtabView();
    });

    const manageRx = document.getElementById('manageRxLink');
    if (manageRx) manageRx.addEventListener('click', (e) => {
      e.preventDefault();
      state.currentSubtab = 'prescriptions';
      renderSidebarNav();
      renderActiveSubtabView();
    });
  }

  function renderPatientAppointments() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>📅 Appointments & Reservations</h2>
          <p>Schedule new consultations, manage existing hospital bookings, and view visit logs.</p>
        </div>
        <div class="view-actions">
          <button class="btn-primary" id="openBookModalBtn2">
            <span>➕</span> Reserve New Appointment
          </button>
        </div>
      </div>

      <div class="dashboard-card" style="margin-bottom: 24px;">
        <div class="card-header-row">
          <h3><span>🗓️</span> Your Reserved Consultations (${state.appointments.length})</h3>
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Doctor & Specialization</th>
                <th>Appointment Date & Time</th>
                <th>Consultation Mode</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${state.appointments.map(a => `
                <tr>
                  <td><strong>${a.id}</strong></td>
                  <td>
                    <strong>${a.doctorName}</strong><br>
                    <small style="color:var(--text-muted);">${a.department}</small>
                  </td>
                  <td>
                    <strong>${a.date}</strong><br>
                    <small>${a.time}</small>
                  </td>
                  <td>
                    <span class="badge ${a.type.includes('In-Person') ? 'badge-in-person' : 'badge-confirmed'}">
                      ${a.type}
                    </span>
                  </td>
                  <td><span style="font-size:12.5px;">${a.reason}</span></td>
                  <td><span class="badge ${a.status === 'Confirmed' ? 'badge-confirmed' : a.status === 'Waiting' ? 'badge-waiting' : 'badge-completed'}">${a.status}</span></td>
                  <td>
                    <button class="btn-secondary btn-sm cancel-apt-btn" data-apt-id="${a.id}">Cancel</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const openBookBtn = document.getElementById('openBookModalBtn2');
    if (openBookBtn) openBookBtn.addEventListener('click', () => openModal('modalBookAppointment'));

    // Cancel appointment buttons
    mainContent.querySelectorAll('.cancel-apt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const aptId = btn.getAttribute('data-apt-id');
        state.appointments = state.appointments.filter(a => a.id !== aptId);
        showToast('Appointment Cancelled', `Booking ${aptId} was cancelled successfully.`, 'warning');
        renderPatientAppointments();
      });
    });
  }

  function renderPatientMedicalRecords() {
    const patientReports = state.labReports.filter(rep => !rep.patientName || rep.patientName === 'Alex Morgan' || rep.patientId === 'HC-88291' || rep.patientId === 'HC-1004');
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>📁 Electronic Medical Records & Lab Diagnostics</h2>
          <p>Secure, HIPAA-compliant diagnostic pathology reports, imaging scans, and doctor sign-offs.</p>
        </div>
      </div>

      <div class="dashboard-grid-2">
        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>🔬</span> Verified Diagnostic Lab Reports (${patientReports.length})</h3>
          </div>
          <div style="display:flex;flex-direction:column;gap:14px;">
            ${patientReports.map(rep => `
              <div style="background:var(--bg-surface-secondary);border:1px solid var(--border-color);border-radius:var(--radius-md);padding:16px;display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <h4 style="font-size:15px;margin-bottom:2px;">${rep.title}</h4>
                  <p style="font-size:12px;color:var(--text-secondary);">Date: ${rep.date} • Ordering Physician: ${rep.doctor}</p>
                  <span class="badge ${rep.flag && (rep.flag.includes('Normal') || rep.flag.includes('Optimal') || rep.flag.includes('Sinus')) ? 'badge-confirmed' : 'badge-waiting'}" style="margin-top:6px;">${rep.flag}</span>
                </div>
                <button class="btn-primary btn-sm view-lab-report-btn" data-report-id="${rep.id}">
                  👁️ View Full Report
                </button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>📋</span> Health Profile & Allergies</h3>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div style="padding:10px;background:var(--bg-surface-secondary);border-radius:var(--radius-md);">
              <strong style="font-size:13px;">Known Allergies:</strong>
              <p style="font-size:13px;color:var(--danger);font-weight:700;">⚠️ Penicillin & Sulfa Drugs (Severe)</p>
            </div>
            <div style="padding:10px;background:var(--bg-surface-secondary);border-radius:var(--radius-md);">
              <strong style="font-size:13px;">Chronic Conditions:</strong>
              <p style="font-size:13px;color:var(--text-primary);">Essential Hypertension (Stage 1), Hyperlipidemia</p>
            </div>
            <div style="padding:10px;background:var(--bg-surface-secondary);border-radius:var(--radius-md);">
              <strong style="font-size:13px;">Surgical History:</strong>
              <p style="font-size:13px;color:var(--text-secondary);">Appendectomy (2018), Right Knee Arthroscopy (2021)</p>
            </div>
            <div style="padding:10px;background:var(--bg-surface-secondary);border-radius:var(--radius-md);">
              <strong style="font-size:13px;">Immunization Status:</strong>
              <p style="font-size:13px;color:var(--success);font-weight:600;">✓ Up to Date (COVID-19 Booster Oct 2025, Flu Nov 2025, Tdap 2022)</p>
            </div>
          </div>
        </div>
      </div>
    `;

    mainContent.querySelectorAll('.view-lab-report-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const repId = btn.getAttribute('data-report-id');
        const rep = state.labReports.find(r => r.id === repId);
        if (rep) showLabReportModal(rep);
      });
    });
  }

  function renderPatientPrescriptions() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>💊 Digital Prescriptions & Pharmacy Orders</h2>
          <p>Active physician-issued medications, electronic refill requests, and pharmacy fulfillment tracking.</p>
        </div>
        <div class="view-actions">
          <button class="btn-primary" id="openRefillBtn">
            <span>💊</span> Request Prescription Refill
          </button>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(300px, 1fr));gap:20px;">
        ${state.prescriptions.map(rx => `
          <div class="dashboard-card" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;">
                <span style="font-size:24px;">💊</span>
                <span class="badge badge-confirmed">${rx.status}</span>
              </div>
              <h3 style="font-size:16px;margin-bottom:4px;">${rx.medicine}</h3>
              <p style="font-size:13px;color:var(--role-primary);font-weight:700;margin-bottom:8px;">Dosage: ${rx.dosage}</p>
              <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:12px;">${rx.instructions}</p>
              <div style="background:var(--bg-surface-secondary);padding:10px;border-radius:var(--radius-sm);font-size:12px;color:var(--text-muted);margin-bottom:14px;">
                <div>Prescribed By: <strong>${rx.prescribedBy}</strong></div>
                <div>Refills Remaining: <strong>${rx.refillsRemaining}</strong></div>
              </div>
            </div>
            <button class="btn-secondary btn-sm refill-direct-btn" data-med-name="${rx.medicine}">
              ⚡ 1-Click Refill Request
            </button>
          </div>
        `).join('')}
      </div>
    `;

    const openRefill = document.getElementById('openRefillBtn');
    if (openRefill) openRefill.addEventListener('click', () => openModal('modalRequestRefill'));

    mainContent.querySelectorAll('.refill-direct-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const medName = btn.getAttribute('data-med-name');
        showToast('Refill Submitted', `Refill request for ${medName} sent to Dr. Sarah Jenkins.`, 'success');
      });
    });
  }

  function renderPatientDoctorsCatalog() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>👨‍⚕️ HealthCare Plus Specialist Directory</h2>
          <p>Find board-certified doctors, check consultation fees, reviews, and reserve appointments.</p>
        </div>
      </div>

      <div class="doctors-catalog-grid">
        ${state.doctors.map(doc => `
          <div class="doctor-card">
            <div class="doc-header">
              <div class="doc-avatar">${doc.avatar}</div>
              <div class="doc-info">
                <h4>${doc.name}</h4>
                <div class="doc-spec">${doc.role}</div>
                <div class="doc-rating">${doc.rating}</div>
              </div>
            </div>
            <div class="doc-details">
              <p>📍 Location: ${doc.room}</p>
              <p>🕒 Clinic Hours: ${doc.availability}</p>
            </div>
            <div class="doc-meta-row">
              <span>Experience: ${doc.experience}</span>
              <span style="color:var(--role-primary);">${doc.fee}</span>
            </div>
            <button class="btn-primary book-doctor-direct-btn" data-doc-name="${doc.name} (${doc.department})">
              📅 Book Appointment
            </button>
          </div>
        `).join('')}
      </div>
    `;

    mainContent.querySelectorAll('.book-doctor-direct-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const docName = btn.getAttribute('data-doc-name');
        const docSelect = document.getElementById('bookDoctorSelect');
        if (docSelect) {
          docSelect.value = docName;
        }
        openModal('modalBookAppointment');
      });
    });
  }

  function renderPatientBilling() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>💳 Billing, Statements & Insurance Claims</h2>
          <p>Manage health insurance coverage, view hospital service invoices, and pay copays securely.</p>
        </div>
      </div>

      <div class="dashboard-grid-2">
        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>🛡️</span> Active Insurance Policy</h3>
            <span class="badge badge-confirmed">Active & Verified</span>
          </div>
          <div style="background:linear-gradient(135deg, #0284c7 0%, #0369a1 100%);color:white;padding:20px;border-radius:var(--radius-md);margin-bottom:14px;box-shadow:var(--shadow-md);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
              <span style="font-size:18px;font-weight:800;">HealthGuard Platinum</span>
              <span style="font-size:24px;">🏥</span>
            </div>
            <div style="font-size:13px;letter-spacing:1px;margin-bottom:12px;">POLICY: #HG-99201-8849</div>
            <div style="display:flex;justify-content:space-between;font-size:12px;opacity:0.9;">
              <span>Holder: <strong>Alex Morgan</strong></span>
              <span>Copay: <strong>$15 / Specialist</strong></span>
            </div>
          </div>
        </div>

        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>📑</span> Outpatient Invoices</h3>
          </div>
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Service</th>
                  <th>Patient Due</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${state.invoices.map(inv => `
                  <tr>
                    <td><strong>${inv.id}</strong></td>
                    <td><small>${inv.service}</small></td>
                    <td><strong>${inv.patientDue}</strong></td>
                    <td><span class="badge ${inv.status === 'Paid' ? 'badge-confirmed' : 'badge-pending'}">${inv.status}</span></td>
                    <td>
                      ${inv.status === 'Unpaid' 
                        ? `<button class="btn-primary btn-sm pay-invoice-btn" data-inv-id="${inv.id}" data-inv-desc="${inv.service}" data-inv-amt="${inv.patientDue}">💳 Pay</button>` 
                        : `<button class="btn-secondary btn-sm print-receipt-btn">🧾 Receipt</button>`}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    mainContent.querySelectorAll('.pay-invoice-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const invId = btn.getAttribute('data-inv-id');
        const invDesc = btn.getAttribute('data-inv-desc');
        const invAmt = btn.getAttribute('data-inv-amt');
        
        const payId = document.getElementById('payInvoiceId');
        const payDesc = document.getElementById('payInvoiceDesc');
        const payAmt = document.getElementById('payInvoiceAmount');

        if (payId) payId.textContent = invId;
        if (payDesc) payDesc.textContent = invDesc;
        if (payAmt) payAmt.textContent = invAmt;

        openModal('modalPayBill');
      });
    });

    mainContent.querySelectorAll('.print-receipt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        showToast('Receipt Generated', 'Hospital payment receipt generated and downloaded.', 'success');
      });
    });
  }

  function renderPatientMessages() {
    const patientMsgs = state.messages.filter(m => !m.patientId || m.patientId === 'HC-88291' || m.patientId === 'HC-1004');
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>💬 Care Team Messaging</h2>
          <p>Communicate directly with Dr. Sarah Jenkins and clinical care staff.</p>
        </div>
        <div class="view-actions">
          <span class="badge badge-confirmed" style="padding: 8px 14px; font-size: 13px;">🔒 HIPAA-Compliant Secure Channel</span>
        </div>
      </div>

      <div class="dashboard-card" style="height:540px;display:flex;flex-direction:column;">
        <div class="card-header-row" style="padding-bottom:12px;border-bottom:1px solid var(--border-color);">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:24px;">🩺</span>
            <div>
              <h4 style="font-size:15px;">Dr. Sarah Jenkins, MD</h4>
              <span style="font-size:11px;color:var(--success);font-weight:700;">● Online • Lead Cardiologist & Primary Care</span>
            </div>
          </div>
          <div style="font-size:12px;color:var(--text-muted);">
            Direct Electronic Health Link
          </div>
        </div>

        <div id="chatMessagesContainer" style="flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;">
          ${patientMsgs.map(m => {
            const isPatient = m.sender === 'patient';
            return `
              <div style="align-self:${isPatient ? 'flex-end' : 'flex-start'};max-width:72%;background:${isPatient ? 'var(--role-primary)' : 'var(--bg-surface-secondary)'};color:${isPatient ? 'white' : 'var(--text-primary)'};padding:12px 16px;border-radius:var(--radius-md);${!isPatient ? 'border:1px solid var(--border-color);' : ''}">
                <strong style="font-size:12px;${isPatient ? 'opacity:0.95;' : 'color:var(--role-primary);'}">${isPatient ? 'You (Alex Morgan)' : m.senderName || 'Dr. Sarah Jenkins'}:</strong>
                <p style="font-size:13px;margin-top:2px;line-height:1.45;">${m.text}</p>
                <span style="font-size:10px;${isPatient ? 'opacity:0.8;' : 'color:var(--text-muted);'}display:block;margin-top:4px;">${m.time || 'Today'}</span>
              </div>
            `;
          }).join('')}
        </div>

        <form id="sendMessageForm" style="display:flex;gap:10px;padding-top:12px;border-top:1px solid var(--border-color);">
          <input type="text" id="chatInput" placeholder="Type message to Dr. Sarah Jenkins..." style="flex:1;padding:10px 14px;border:1.5px solid var(--border-color);border-radius:var(--radius-md);" required>
          <button type="submit" class="btn-primary">Send Message</button>
        </form>
      </div>
    `;

    const chatBox = document.getElementById('chatMessagesContainer');
    if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

    const sendMsgForm = document.getElementById('sendMessageForm');
    if (sendMsgForm) {
      sendMsgForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const chatInput = document.getElementById('chatInput');
        const text = chatInput.value.trim();
        if (!text) return;

        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        const newMsg = {
          id: Date.now(),
          sender: 'patient',
          senderName: 'Alex Morgan',
          patientId: 'HC-88291',
          text: text,
          time: 'Today, ' + timeStr
        };

        state.messages.push(newMsg);
        try {
          localStorage.setItem('healthcare_chat_messages', JSON.stringify(state.messages));
        } catch (err) {
          console.error(err);
        }

        if (chatBox) {
          const msgEl = document.createElement('div');
          msgEl.style.cssText = 'align-self:flex-end;max-width:72%;background:var(--role-primary);color:white;padding:12px 16px;border-radius:var(--radius-md);';
          msgEl.innerHTML = `
            <strong style="font-size:12px;opacity:0.95;">You (Alex Morgan):</strong>
            <p style="font-size:13px;margin-top:2px;line-height:1.45;">${text}</p>
            <span style="font-size:10px;opacity:0.8;display:block;margin-top:4px;">Today, ${timeStr}</span>
          `;
          chatBox.appendChild(msgEl);
          chatBox.scrollTop = chatBox.scrollHeight;
        }

        chatInput.value = '';

        // Doctor automated clinical response after 1.2s
        setTimeout(() => {
          const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
          let replyText = "Thank you for reaching out, Alex. I have reviewed your clinical note and updated your electronic chart. Please keep monitoring your symptoms.";
          const lower = text.toLowerCase();
          if (lower.includes('refill') || lower.includes('medication') || lower.includes('pill') || lower.includes('dose') || lower.includes('dosage')) {
            replyText = "I have noted your medication inquiry. Your current prescription regimen remains active, and refills have been synchronized with your registered pharmacy.";
          } else if (lower.includes('appointment') || lower.includes('schedule') || lower.includes('visit') || lower.includes('clinic')) {
            replyText = "I see your upcoming clinic visit on our schedule. Our team will perform the comprehensive vitals checkup then.";
          } else if (lower.includes('pain') || lower.includes('chest') || lower.includes('dizzy') || lower.includes('emergency')) {
            replyText = "If you are experiencing acute chest discomfort or severe shortness of breath, please immediately alert our 24/7 Emergency Response unit or call local emergency dispatch.";
          } else if (lower.includes('lab') || lower.includes('report') || lower.includes('blood') || lower.includes('test')) {
            replyText = "Your diagnostic reports are posted under your Medical & Lab Records tab. Let me know if you would like me to clarify any specific analyte value.";
          }

          const replyMsg = {
            id: Date.now() + 1,
            sender: 'doctor',
            senderName: 'Dr. Sarah Jenkins, MD',
            patientId: 'HC-88291',
            text: replyText,
            time: 'Today, ' + replyTime
          };

          state.messages.push(replyMsg);
          try {
            localStorage.setItem('healthcare_chat_messages', JSON.stringify(state.messages));
          } catch (err) {
            console.error(err);
          }

          if (chatBox) {
            const replyEl = document.createElement('div');
            replyEl.style.cssText = 'align-self:flex-start;max-width:72%;background:var(--bg-surface-secondary);padding:12px 16px;border-radius:var(--radius-md);border:1px solid var(--border-color);';
            replyEl.innerHTML = `
              <strong style="font-size:12px;color:var(--role-primary);">Dr. Sarah Jenkins, MD:</strong>
              <p style="font-size:13px;margin-top:2px;line-height:1.45;">${replyText}</p>
              <span style="font-size:10px;color:var(--text-muted);display:block;margin-top:4px;">Today, ${replyTime}</span>
            `;
            chatBox.appendChild(replyEl);
            chatBox.scrollTop = chatBox.scrollHeight;
          }
        }, 1200);
      });
    }
  }

  // =========================================================================
  // 8. DOCTOR ROLE VIEWS
  // =========================================================================

  function renderDoctorClinicalHub() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>🩺 Clinical Workstation & Consultation Hub</h2>
          <p>Dr. Sarah Jenkins, MD • Cardiology Department Lead • Clinic Room 304</p>
        </div>
        <div class="view-actions">
          <button class="btn-primary" id="startSoapConsultBtn">
            <span>📋</span> Launch SOAP Consultation Encounter
          </button>
        </div>
      </div>

      <!-- Doctor KPI Grid -->
      <div class="kpi-grid">
        <div class="kpi-card" id="docKpiSchedule" style="cursor:pointer;" title="Click to open Today's Schedule">
          <div class="kpi-icon">👥</div>
          <div class="kpi-data">
            <h3>14</h3>
            <p>Today's Patients Scheduled ➔</p>
            <span class="kpi-trend trend-up">4 Completed • 10 Remaining</span>
          </div>
        </div>

        <div class="kpi-card" id="docKpiQueue" style="cursor:pointer;" title="Click to open Live Waiting Queue">
          <div class="kpi-icon">⏳</div>
          <div class="kpi-data">
            <h3>3</h3>
            <p>Waiting Room Queue ➔</p>
            <span class="kpi-trend trend-down">Avg Triage Wait: 8 mins</span>
          </div>
        </div>

        <div class="kpi-card" id="docKpiLabs" style="cursor:pointer;" title="Click to review Pending Labs">
          <div class="kpi-icon">🔬</div>
          <div class="kpi-data">
            <h3>2</h3>
            <p>Lab Results for Sign-off ➔</p>
            <span class="kpi-trend trend-neutral">1 Critical • 1 Normal</span>
          </div>
        </div>

        <div class="kpi-card" id="docKpiRx" style="cursor:pointer;" title="Click to open Refill Approvals">
          <div class="kpi-icon">💊</div>
          <div class="kpi-data">
            <h3>1</h3>
            <p>Refill Requests Pending ➔</p>
            <span class="kpi-trend trend-up">1-Click Approve</span>
          </div>
        </div>
      </div>

      <!-- Today's Live Clinical Schedule & Queue -->
      <div class="dashboard-grid-2">
        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>🕒</span> Today's Patient Consultation Timeline</h3>
            <span class="badge badge-confirmed">Clinic Room 304 Active</span>
          </div>
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Slot Time</th>
                  <th>Mode</th>
                  <th>Triage Priority</th>
                  <th>Encounter</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <div class="patient-cell">
                      <div class="patient-avatar-mini">👤</div>
                      <div>
                        <strong>Alex Morgan</strong><br>
                        <small>ID: #HC-88291 • Age 34</small>
                      </div>
                    </div>
                  </td>
                  <td>10:30 AM</td>
                  <td><span class="badge badge-in-person">In-Person</span></td>
                  <td><span class="badge badge-confirmed">Routine Review</span></td>
                  <td><button class="btn-primary btn-sm open-soap-btn">Open SOAP</button></td>
                </tr>

                <tr>
                  <td>
                    <div class="patient-cell">
                      <div class="patient-avatar-mini">👤</div>
                      <div>
                        <strong>Elena Rostova</strong><br>
                        <small>ID: #HC-74129 • Age 48</small>
                      </div>
                    </div>
                  </td>
                  <td>11:00 AM</td>
                  <td><span class="badge badge-in-person">In-Person</span></td>
                  <td><span class="badge badge-emergency">Urgent (Palpitations)</span></td>
                  <td><button class="btn-primary btn-sm open-soap-btn">Open SOAP</button></td>
                </tr>

                <tr>
                  <td>
                    <div class="patient-cell">
                      <div class="patient-avatar-mini">👤</div>
                      <div>
                        <strong>David Kim</strong><br>
                        <small>ID: #HC-63201 • Age 56</small>
                      </div>
                    </div>
                  </td>
                  <td>11:45 AM</td>
                  <td><span class="badge badge-in-person">🏥 Clinical Review</span></td>
                  <td><span class="badge badge-confirmed">Post-Op Review</span></td>
                  <td><button class="btn-primary btn-sm open-soap-btn">Begin Encounter</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>⚠️</span> Critical Diagnostic Alerts</h3>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div style="background:#fee2e2;border:1px solid #fca5a5;border-radius:var(--radius-md);padding:14px;">
              <strong style="color:#991b1b;font-size:13.5px;">🚨 Elevated High-Sensitivity Troponin I</strong>
              <p style="font-size:12px;color:#7f1d1d;margin-top:2px;">Patient: Marcus Vance (ER Bed 2) • Result: 0.14 ng/mL (Ref: &lt; 0.04). Immediate Cardiology review requested.</p>
              <button class="btn-danger btn-sm" style="margin-top:8px;" id="erReviewBtn">Review ER File</button>
            </div>

            <div style="background:#fef3c7;border:1px solid #fde68a;border-radius:var(--radius-md);padding:14px;">
              <strong style="color:#92400e;font-size:13.5px;">⚠️ Potassium Level Follow-up</strong>
              <p style="font-size:12px;color:#78350f;margin-top:2px;">Patient: Elena Rostova • Result: 3.4 mEq/L (Borderline low). Consider potassium supplement.</p>
              <button class="btn-secondary btn-sm" style="margin-top:8px;" id="adjustMedsBtn">Adjust Medication</button>
            </div>
          </div>
        </div>
      </div>
    `;

    const soapBtn = document.getElementById('startSoapConsultBtn');
    if (soapBtn) soapBtn.addEventListener('click', () => openModal('modalSoapConsultation'));

    mainContent.querySelectorAll('.open-soap-btn').forEach(btn => {
      btn.addEventListener('click', () => openModal('modalSoapConsultation'));
    });

    const hubReportBtn = document.getElementById('hubSubmitLabReportBtn');
    if (hubReportBtn) hubReportBtn.addEventListener('click', () => {
      state.currentSubtab = 'submit-report';
      renderSidebarNav();
      renderActiveSubtabView();
    });

    const erBtn = document.getElementById('erReviewBtn');
    if (erBtn) erBtn.addEventListener('click', () => {
      showToast('ER Transfer Alert', 'Patient Marcus Vance clinical chart opened in ER viewer.', 'warning');
    });

    const adjBtn = document.getElementById('adjustMedsBtn');
    if (adjBtn) adjBtn.addEventListener('click', () => {
      showToast('Rx Adjustment', 'Prescription order updated with Potassium Chloride 20mEq.', 'success');
    });

    const docKpiSchedule = document.getElementById('docKpiSchedule');
    if (docKpiSchedule) docKpiSchedule.addEventListener('click', () => {
      state.currentSubtab = 'schedule';
      renderSidebarNav();
      renderActiveSubtabView();
    });

    const docKpiQueue = document.getElementById('docKpiQueue');
    if (docKpiQueue) docKpiQueue.addEventListener('click', () => {
      state.currentSubtab = 'queue';
      renderSidebarNav();
      renderActiveSubtabView();
    });

    const docKpiLabs = document.getElementById('docKpiLabs');
    if (docKpiLabs) docKpiLabs.addEventListener('click', () => {
      state.currentSubtab = 'lab-review';
      renderSidebarNav();
      renderActiveSubtabView();
    });

    const docKpiRx = document.getElementById('docKpiRx');
    if (docKpiRx) docKpiRx.addEventListener('click', () => {
      state.currentSubtab = 'rx-approvals';
      renderSidebarNav();
      renderActiveSubtabView();
    });
  }

  function renderDoctorPatientQueue() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>📋 Live Waiting Room Queue & Clinical Triage</h2>
          <p>Triage roster, SOAP encounter records, and digital order dispatch.</p>
        </div>
      </div>

      <div class="dashboard-card">
        <div class="card-header-row">
          <h3><span>👥</span> Live Waiting Room Triage Queue</h3>
          <span class="badge badge-waiting">3 Patients Waiting in Clinic</span>
        </div>
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Queue #</th>
                <th>Patient Name</th>
                <th>Wait Time</th>
                <th>Triage Priority</th>
                <th>Vitals Summary</th>
                <th>Clinical Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Q-01</strong></td>
                <td><strong>Elena Rostova (F, 48)</strong><br><small>ID: #HC-74129</small></td>
                <td>14 min</td>
                <td><span class="badge badge-emergency">High Priority</span></td>
                <td>BP: 138/92 • HR: 104 bpm</td>
                <td><button class="btn-primary btn-sm open-soap-btn">Begin Encounter</button></td>
              </tr>
              <tr>
                <td><strong>Q-02</strong></td>
                <td><strong>Alex Morgan (M, 34)</strong><br><small>ID: #HC-88291</small></td>
                <td>8 min</td>
                <td><span class="badge badge-confirmed">Routine Follow-up</span></td>
                <td>BP: 120/80 • HR: 72 bpm</td>
                <td><button class="btn-primary btn-sm open-soap-btn">Begin Encounter</button></td>
              </tr>
              <tr>
                <td><strong>Q-03</strong></td>
                <td><strong>David Kim (M, 56)</strong><br><small>ID: #HC-63201</small></td>
                <td>2 min</td>
                <td><span class="badge badge-confirmed">Clinical Checkup</span></td>
                <td>BP: 126/82 • HR: 68 bpm</td>
                <td><button class="btn-primary btn-sm open-soap-btn">Begin Encounter</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    mainContent.querySelectorAll('.open-soap-btn').forEach(btn => {
      btn.addEventListener('click', () => openModal('modalSoapConsultation'));
    });


  }

  function renderDoctorPatientsDirectory() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>👥 Doctor's Assigned Patients Directory</h2>
          <p>Medical histories, chronic disease registries, and longitudinal vitals tracking.</p>
        </div>
      </div>

      <div class="dashboard-card">
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Patient ID</th>
                <th>Primary Diagnosis</th>
                <th>Last Consult</th>
                <th>Active Medications</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Alex Morgan</strong></td>
                <td>#HC-88291</td>
                <td>Essential Hypertension</td>
                <td>Aug 18, 2026</td>
                <td>Atorvastatin 20mg, Lisinopril 10mg</td>
                <td><button class="btn-primary btn-sm open-soap-btn">Open Chart</button></td>
              </tr>
              <tr>
                <td><strong>Elena Rostova</strong></td>
                <td>#HC-74129</td>
                <td>Paroxysmal Atrial Fibrillation</td>
                <td>Aug 10, 2026</td>
                <td>Metoprolol 50mg, Eliquis 5mg</td>
                <td><button class="btn-primary btn-sm open-soap-btn">Open Chart</button></td>
              </tr>
              <tr>
                <td><strong>David Kim</strong></td>
                <td>#HC-63201</td>
                <td>Coronary Artery Disease (Post-Stent)</td>
                <td>Jul 24, 2026</td>
                <td>Plavix 75mg, Aspirin 81mg</td>
                <td><button class="btn-primary btn-sm open-soap-btn">Open Chart</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    mainContent.querySelectorAll('.open-soap-btn').forEach(btn => {
      btn.addEventListener('click', () => openModal('modalSoapConsultation'));
    });
  }

  function renderDoctorLabReview() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>🔬 Diagnostic Pathology & Lab Orders Sign-off</h2>
          <p>Review incoming laboratory results, approve diagnostic findings, and order clinical follow-ups.</p>
        </div>
        <div class="view-actions">
          <button class="btn-primary" id="goToSubmitReportBtn">
            <span>📝</span> Author & Submit New Report
          </button>
        </div>
      </div>

      <div class="dashboard-card">
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Lab Report ID</th>
                <th>Patient</th>
                <th>Test Panel</th>
                <th>Flag / Findings</th>
                <th>Date Received</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${state.labReports.map(rep => `
                <tr>
                  <td><strong>${rep.id}</strong></td>
                  <td><strong>${rep.patientName || 'Alex Morgan'}</strong><br><small>${rep.patientId || '#HC-88291'}</small></td>
                  <td>${rep.title}</td>
                  <td><span class="badge ${rep.flag && (rep.flag.includes('Normal') || rep.flag.includes('Optimal') || rep.flag.includes('Sinus')) ? 'badge-confirmed' : 'badge-waiting'}">${rep.flag}</span></td>
                  <td>${rep.date}</td>
                  <td>
                    <div style="display:flex;gap:6px;">
                      <button class="btn-secondary btn-sm doc-view-rep-btn" data-rep-id="${rep.id}">
                        👁️ View
                      </button>
                      <button class="btn-primary btn-sm doc-signoff-btn" data-rep-id="${rep.id}">
                        ✍️ Sign Off
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const authorBtn = document.getElementById('goToSubmitReportBtn');
    if (authorBtn) {
      authorBtn.addEventListener('click', () => {
        state.currentSubtab = 'submit-report';
        renderSidebarNav();
        renderActiveSubtabView();
      });
    }

    mainContent.querySelectorAll('.doc-view-rep-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const repId = btn.getAttribute('data-rep-id');
        const rep = state.labReports.find(r => r.id === repId);
        if (rep) showLabReportModal(rep);
      });
    });

    mainContent.querySelectorAll('.doc-signoff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const repId = btn.getAttribute('data-rep-id');
        const rep = state.labReports.find(r => r.id === repId);
        if (rep) {
          rep.flag = 'Verified by Dr. Jenkins';
          rep.doctor = state.profiles.doctor.name;
        }
        showToast('Report Signed', `Diagnostic report ${repId} officially signed and approved into patient record.`, 'success');
        renderDoctorLabReview();
      });
    });
  }


  // =========================================================================
  // DOCTOR REPORT SUBMISSION & MESSAGING IMPLEMENTATIONS
  // =========================================================================

  function renderDoctorSubmitReport() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>📝 Submit Clinical Diagnostic & Pathology Report</h2>
          <p>Author and publish verified laboratory findings, biomarker panels, and physician notes directly into patient records.</p>
        </div>
        <div class="view-actions">
          <button class="btn-secondary" id="viewLabReviewSubtabBtn">
            <span>🔬</span> Review All Signed Labs
          </button>
        </div>
      </div>

      <div class="dashboard-grid-2" style="grid-template-columns: 1.4fr 1fr; align-items: start;">
        <!-- Report Authoring Form -->
        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>🧪</span> Laboratory Report Entry Form</h3>
            <span class="badge badge-confirmed">CAP/CLIA Standard</span>
          </div>

          <form id="submitLabReportForm" style="display:flex;flex-direction:column;gap:16px;">
            <div class="form-row-2">
              <div class="form-group">
                <label for="labPatientSelect">Target Patient *</label>
                <select id="labPatientSelect" required>
                  <option value="Alex Morgan|HC-88291|34 / Male" selected>Alex Morgan (ID: #HC-88291 • Age 34 M - Primary Patient)</option>
                  <option value="Elena Rostova|HC-74129|42 / Female">Elena Rostova (ID: #HC-74129 • Age 42 F)</option>
                  <option value="David Kim|HC-63201|56 / Male">David Kim (ID: #HC-63201 • Age 56 M)</option>
                  <option value="Marcus Vance|HC-55012|61 / Male">Marcus Vance (ID: #HC-55012 • Age 61 M)</option>
                </select>
              </div>
              <div class="form-group">
                <label for="labExamDate">Specimen Collection Date *</label>
                <input type="date" id="labExamDate" value="2026-08-23" required>
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="labPanelPreset">Select Diagnostic Panel Template *</label>
                <select id="labPanelPreset">
                  <option value="Comprehensive Metabolic & Lipid Panel">Comprehensive Metabolic & Lipid Panel</option>
                  <option value="Complete Blood Count (CBC with Differential)">Complete Blood Count (CBC with Differential)</option>
                  <option value="Cardiac Biomarker & High-Sensitivity Troponin">Cardiac Biomarker & High-Sensitivity Troponin</option>
                  <option value="Thyroid Function Profile (TSH & Free T4)">Thyroid Function Profile (TSH & Free T4)</option>
                  <option value="Renal Function & Serum Electrolytes">Renal Function & Serum Electrolytes</option>
                  <option value="Liver Function Profile (Hepatic Panel)">Liver Function Profile (Hepatic Panel)</option>
                  <option value="Custom Diagnostic Panel">Custom Diagnostic Panel (Manual Entry)</option>
                </select>
              </div>
              <div class="form-group">
                <label for="labPanelTitle">Official Panel Title *</label>
                <input type="text" id="labPanelTitle" value="Comprehensive Metabolic & Lipid Panel" required>
              </div>
            </div>

            <div class="form-row-2">
              <div class="form-group">
                <label for="labDoctorName">Authoring / Ordering Physician *</label>
                <input type="text" id="labDoctorName" value="Dr. Sarah Jenkins, MD" required>
              </div>
              <div class="form-group">
                <label for="labSpecimen">Specimen Type</label>
                <select id="labSpecimen">
                  <option value="Serum / Venous Blood" selected>Serum / Venous Blood</option>
                  <option value="Whole Blood (EDTA)">Whole Blood (EDTA)</option>
                  <option value="Clean Catch Urine">Clean Catch Urine</option>
                  <option value="Diagnostic Imaging / ECG">Diagnostic Imaging / ECG</option>
                  <option value="Histopathology Tissue Biopsy">Histopathology Tissue Biopsy</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="labOverallFlag">Overall Diagnostic Evaluation Flag *</label>
              <select id="labOverallFlag" required>
                <option value="Normal Range" selected>Normal Range (All physiological markers optimal)</option>
                <option value="Optimal Sinus Rhythm">Optimal / Baseline Stable</option>
                <option value="Borderline Elevation">Borderline Elevation (Monitor during next checkup)</option>
                <option value="Action Required">Action Required (Requires Medication Adjustment)</option>
                <option value="Critical Attention">Critical Attention (Immediate Clinical Follow-up)</option>
              </select>
            </div>

            <!-- Analytes Table Builder -->
            <div style="border:1px solid var(--border-color);border-radius:var(--radius-md);padding:14px;background:var(--bg-surface-secondary);">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <strong style="font-size:13.5px;">Diagnostic Analytes & Laboratory Measurements</strong>
                <button type="button" class="btn-secondary btn-sm" id="addAnalyteRowBtn">
                  <span>➕</span> Add Analyte Row
                </button>
              </div>

              <div class="table-container" style="max-height:240px;overflow-y:auto;background:var(--bg-surface);border-radius:var(--radius-sm);border:1px solid var(--border-color);">
                <table class="data-table" style="font-size:12.5px;">
                  <thead>
                    <tr>
                      <th style="width:30%;">Test Analyte</th>
                      <th style="width:24%;">Observed Result</th>
                      <th style="width:26%;">Reference Interval</th>
                      <th style="width:14%;">Status</th>
                      <th style="width:6%;"></th>
                    </tr>
                  </thead>
                  <tbody id="analytesTableBody">
                    <!-- Populated dynamically based on template -->
                  </tbody>
                </table>
              </div>
            </div>

            <div class="form-group">
              <label for="labNotes">Physician Clinical Impression & Dietary/Medication Directives *</label>
              <textarea id="labNotes" rows="3" required placeholder="Enter clinical interpretation, patient directives, or follow-up schedule...">Analytes reflect optimal metabolic regulation and normal cardiac biomarker profile. Continue standard preventive care.</textarea>
            </div>

            <div style="display:flex;align-items:flex-start;gap:10px;padding:12px;background:var(--bg-surface-secondary);border-radius:var(--radius-md);border:1px solid var(--border-color);">
              <input type="checkbox" id="labAttestationCheck" required style="margin-top:3px;cursor:pointer;">
              <label for="labAttestationCheck" style="font-size:12px;color:var(--text-secondary);cursor:pointer;line-height:1.4;">
                I, Dr. Sarah Jenkins, MD, certify that these laboratory test results have been authenticated and reviewed according to hospital clinical guidelines. Publishing will instantly synchronize this record with the patient's portal and clinical history.
              </label>
            </div>

            <button type="submit" class="btn-primary" style="padding:12px;font-size:15px;justify-content:center;">
              <span>🚀</span> Publish Report to Patient Record
            </button>
          </form>
        </div>

        <!-- Sidebar: Recently Published Reports & Live Patient Record Sync -->
        <div style="display:flex;flex-direction:column;gap:20px;">
          <div class="dashboard-card">
            <div class="card-header-row">
              <h3><span>📋</span> Recently Published Reports</h3>
              <span class="badge badge-confirmed">${state.labReports.length} Total</span>
            </div>
            <p style="font-size:12.5px;color:var(--text-secondary);margin-bottom:12px;">
              Reports published here are instantly mirrored in the Patient Portal under <strong>Medical & Lab Records</strong>.
            </p>
            <div id="publishedReportsList" style="display:flex;flex-direction:column;gap:10px;max-height:480px;overflow-y:auto;">
              ${state.labReports.map(rep => `
                <div style="padding:12px;background:var(--bg-surface-secondary);border:1px solid var(--border-color);border-radius:var(--radius-md);">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;">
                    <div>
                      <strong style="font-size:13px;color:var(--role-primary);">${rep.id}</strong>
                      <h5 style="font-size:13px;margin:2px 0;">${rep.title}</h5>
                      <span style="font-size:11.5px;color:var(--text-muted);">Patient: <strong>${rep.patientName || 'Alex Morgan'}</strong> (${rep.patientId || '#HC-88291'})</span>
                    </div>
                    <span class="badge ${rep.flag && (rep.flag.includes('Normal') || rep.flag.includes('Optimal') || rep.flag.includes('Sinus')) ? 'badge-confirmed' : 'badge-waiting'}" style="font-size:10px;">${rep.flag}</span>
                  </div>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;padding-top:6px;border-top:1px dashed var(--border-color);">
                    <span style="font-size:11px;color:var(--text-muted);">📅 ${rep.date}</span>
                    <button class="btn-secondary btn-sm preview-doc-rep-btn" data-rep-id="${rep.id}">
                      👁️ View Report
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    // Analyte Presets
    const presets = {
      'Comprehensive Metabolic & Lipid Panel': [
        { test: 'Total Cholesterol', result: '172 mg/dL', refRange: '< 200 mg/dL', status: 'Normal' },
        { test: 'HDL Cholesterol (Good)', result: '58 mg/dL', refRange: '> 40 mg/dL', status: 'Normal' },
        { test: 'LDL Cholesterol', result: '98 mg/dL', refRange: '< 100 mg/dL', status: 'Normal' },
        { test: 'Triglycerides', result: '110 mg/dL', refRange: '< 150 mg/dL', status: 'Normal' },
        { test: 'Fasting Blood Glucose', result: '92 mg/dL', refRange: '70 - 99 mg/dL', status: 'Normal' },
        { test: 'Serum Creatinine', result: '0.9 mg/dL', refRange: '0.6 - 1.2 mg/dL', status: 'Normal' }
      ],
      'Complete Blood Count (CBC with Differential)': [
        { test: 'White Blood Cell (WBC)', result: '6.5 x10^3/uL', refRange: '4.5 - 11.0', status: 'Normal' },
        { test: 'Red Blood Cell (RBC)', result: '4.90 x10^6/uL', refRange: '4.30 - 5.90', status: 'Normal' },
        { test: 'Hemoglobin', result: '15.2 g/dL', refRange: '13.5 - 17.5', status: 'Normal' },
        { test: 'Hematocrit', result: '44.8 %', refRange: '41.0 - 50.0', status: 'Normal' },
        { test: 'Platelet Count', result: '245 x10^3/uL', refRange: '150 - 450', status: 'Normal' }
      ],
      'Cardiac Biomarker & High-Sensitivity Troponin': [
        { test: 'High-Sensitivity Troponin I', result: '0.01 ng/mL', refRange: '< 0.04 ng/mL', status: 'Normal' },
        { test: 'Creatine Kinase-MB (CK-MB)', result: '2.1 ng/mL', refRange: '< 5.0 ng/mL', status: 'Normal' },
        { test: 'hs-CRP (Inflammation)', result: '0.8 mg/L', refRange: '< 1.0 mg/L', status: 'Normal' },
        { test: 'NT-proBNP', result: '65 pg/mL', refRange: '< 125 pg/mL', status: 'Normal' }
      ],
      'Thyroid Function Profile (TSH & Free T4)': [
        { test: 'TSH (Thyroid Stimulating Hormone)', result: '1.85 uIU/mL', refRange: '0.45 - 4.50', status: 'Normal' },
        { test: 'Free Thyroxine (Free T4)', result: '1.24 ng/dL', refRange: '0.82 - 1.77', status: 'Normal' },
        { test: 'Total Triiodothyronine (T3)', result: '120 ng/dL', refRange: '71 - 180', status: 'Normal' }
      ],
      'Renal Function & Serum Electrolytes': [
        { test: 'Blood Urea Nitrogen (BUN)', result: '14 mg/dL', refRange: '7 - 20 mg/dL', status: 'Normal' },
        { test: 'Serum Creatinine', result: '0.92 mg/dL', refRange: '0.6 - 1.2 mg/dL', status: 'Normal' },
        { test: 'eGFR', result: '> 90 mL/min/1.73m²', refRange: '> 60 mL/min', status: 'Normal' },
        { test: 'Serum Sodium', result: '140 mEq/L', refRange: '136 - 145 mEq/L', status: 'Normal' },
        { test: 'Serum Potassium', result: '4.2 mEq/L', refRange: '3.5 - 5.0 mEq/L', status: 'Normal' }
      ],
      'Liver Function Profile (Hepatic Panel)': [
        { test: 'Alanine Aminotransferase (ALT)', result: '22 U/L', refRange: '7 - 56 U/L', status: 'Normal' },
        { test: 'Aspartate Aminotransferase (AST)', result: '20 U/L', refRange: '10 - 40 U/L', status: 'Normal' },
        { test: 'Alkaline Phosphatase (ALP)', result: '68 U/L', refRange: '44 - 147 U/L', status: 'Normal' },
        { test: 'Total Bilirubin', result: '0.6 mg/dL', refRange: '0.2 - 1.2 mg/dL', status: 'Normal' }
      ],
      'Custom Diagnostic Panel': [
        { test: 'Custom Analyte 1', result: '100', refRange: '80 - 120', status: 'Normal' }
      ]
    };

    function populateAnalytes(presetName) {
      const tbody = document.getElementById('analytesTableBody');
      if (!tbody) return;
      const rows = presets[presetName] || presets['Comprehensive Metabolic & Lipid Panel'];
      tbody.innerHTML = '';
      rows.forEach(r => addRow(r.test, r.result, r.refRange, r.status));
    }

    function addRow(test = '', result = '', refRange = '', status = 'Normal') {
      const tbody = document.getElementById('analytesTableBody');
      if (!tbody) return;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input type="text" class="analyte-test" value="${test}" placeholder="Analyte name" style="width:100%;padding:4px 8px;border:1px solid var(--border-color);border-radius:4px;" required></td>
        <td><input type="text" class="analyte-result" value="${result}" placeholder="e.g. 172 mg/dL" style="width:100%;padding:4px 8px;border:1px solid var(--border-color);border-radius:4px;" required></td>
        <td><input type="text" class="analyte-ref" value="${refRange}" placeholder="e.g. < 200 mg/dL" style="width:100%;padding:4px 8px;border:1px solid var(--border-color);border-radius:4px;"></td>
        <td>
          <select class="analyte-status" style="width:100%;padding:4px 6px;border:1px solid var(--border-color);border-radius:4px;">
            <option value="Normal" ${status === 'Normal' ? 'selected' : ''}>Normal</option>
            <option value="High" ${status === 'High' ? 'selected' : ''}>High</option>
            <option value="Low" ${status === 'Low' ? 'selected' : ''}>Low</option>
            <option value="Critical" ${status === 'Critical' ? 'selected' : ''}>Critical</option>
          </select>
        </td>
        <td style="text-align:center;">
          <button type="button" class="del-row-btn" style="background:none;border:none;color:var(--danger);cursor:pointer;font-size:14px;" title="Remove row">✖</button>
        </td>
      `;
      tr.querySelector('.del-row-btn').addEventListener('click', () => {
        if (tbody.querySelectorAll('tr').length > 1) {
          tr.remove();
        } else {
          showToast('Required Analyte', 'At least one analyte row is required in the report.', 'warning');
        }
      });
      tbody.appendChild(tr);
    }

    // Populate initial analytes
    populateAnalytes('Comprehensive Metabolic & Lipid Panel');

    // Preset dropdown listener
    const presetSelect = document.getElementById('labPanelPreset');
    const panelTitleInput = document.getElementById('labPanelTitle');
    if (presetSelect) {
      presetSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val !== 'Custom Diagnostic Panel') {
          panelTitleInput.value = val;
        }
        populateAnalytes(val);
      });
    }

    // Add row button
    const addRowBtn = document.getElementById('addAnalyteRowBtn');
    if (addRowBtn) {
      addRowBtn.addEventListener('click', () => addRow());
    }

    // Link to Lab Review
    const viewLabRevBtn = document.getElementById('viewLabReviewSubtabBtn');
    if (viewLabRevBtn) {
      viewLabRevBtn.addEventListener('click', () => {
        state.currentSubtab = 'lab-review';
        renderSidebarNav();
        renderActiveSubtabView();
      });
    }

    // Preview report button listeners
    mainContent.querySelectorAll('.preview-doc-rep-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const repId = btn.getAttribute('data-rep-id');
        const rep = state.labReports.find(r => r.id === repId);
        if (rep) showLabReportModal(rep);
      });
    });

    // Form submission
    const form = document.getElementById('submitLabReportForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const patientData = document.getElementById('labPatientSelect').value.split('|');
        const patientName = patientData[0];
        const patientId = patientData[1];
        const patientInfo = patientData[2];

        const examDate = document.getElementById('labExamDate').value;
        const panelTitle = document.getElementById('labPanelTitle').value.trim();
        const doctorName = document.getElementById('labDoctorName').value.trim();
        const specimenType = document.getElementById('labSpecimen').value;
        const overallFlag = document.getElementById('labOverallFlag').value;
        const notes = document.getElementById('labNotes').value.trim();

        // Extract analytes
        const rows = document.querySelectorAll('#analytesTableBody tr');
        const details = [];
        rows.forEach(tr => {
          const test = tr.querySelector('.analyte-test').value.trim();
          const result = tr.querySelector('.analyte-result').value.trim();
          const refRange = tr.querySelector('.analyte-ref').value.trim();
          const status = tr.querySelector('.analyte-status').value;
          if (test && result) {
            details.push({ test, result, refRange, status });
          }
        });

        if (details.length === 0) {
          showToast('Incomplete Form', 'Please add at least one valid analyte test result.', 'warning');
          return;
        }

        const newId = 'LAB-' + Math.floor(1000 + Math.random() * 9000);
        const newReport = {
          id: newId,
          title: panelTitle,
          date: examDate,
          doctor: doctorName,
          patientName: patientName,
          patientId: patientId,
          patientInfo: patientInfo,
          specimen: specimenType,
          status: 'Reviewed & Signed',
          flag: overallFlag,
          notes: notes,
          details: details
        };

        // Add to front of array
        state.labReports.unshift(newReport);

        // Save to localStorage
        try {
          localStorage.setItem('healthcare_lab_reports', JSON.stringify(state.labReports));
        } catch (err) {
          console.error(err);
        }

        // Add system notification
        state.notifications.unshift({
          id: 'NOTIF-' + Date.now(),
          title: `Diagnostic Lab Published: ${panelTitle} for ${patientName}`,
          time: 'Just now',
          unread: true
        });
        updateNotificationCount();

        showToast(
          'Diagnostic Report Published',
          `Report ${newId} (${panelTitle}) successfully published to ${patientName}'s official health record.`,
          'success'
        );

        // Re-render view to refresh published list
        renderDoctorSubmitReport();
      });
    }
  }

  function renderDoctorMessages() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>💬 Patient Inquiries & Clinical Chat</h2>
          <p>Direct communication channel with registered patients for follow-up questions and care coordination.</p>
        </div>
        <div class="view-actions">
          <span class="badge badge-confirmed" style="padding: 8px 14px; font-size: 13px;">🔒 Encrypted Clinical Messaging</span>
        </div>
      </div>

      <div class="dashboard-grid-2" style="grid-template-columns: 1fr 2fr; align-items: start;">
        <!-- Conversations List -->
        <div class="dashboard-card">
          <div class="card-header-row" style="margin-bottom:12px;">
            <h3><span>👥</span> Active Patients</h3>
            <span class="badge badge-confirmed">3 Active</span>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            <div style="padding:12px;background:var(--role-primary-light);border:1.5px solid var(--role-primary);border-radius:var(--radius-md);cursor:pointer;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:13.5px;color:var(--role-primary);">Alex Morgan</strong>
                <span class="badge badge-confirmed" style="font-size:10px;">Primary Care</span>
              </div>
              <p style="font-size:11.5px;color:var(--text-secondary);margin:4px 0 0 0;">ID: #HC-88291 • Hypertension</p>
              <small style="font-size:10.5px;color:var(--text-muted);">Last activity: Just now</small>
            </div>

            <div style="padding:12px;background:var(--bg-surface-secondary);border:1px solid var(--border-color);border-radius:var(--radius-md);opacity:0.8;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:13.5px;">Elena Rostova</strong>
                <span class="badge badge-waiting" style="font-size:10px;">Cardiology</span>
              </div>
              <p style="font-size:11.5px;color:var(--text-secondary);margin:4px 0 0 0;">ID: #HC-74129 • Palpitations</p>
              <small style="font-size:10.5px;color:var(--text-muted);">Last activity: Yesterday</small>
            </div>

            <div style="padding:12px;background:var(--bg-surface-secondary);border:1px solid var(--border-color);border-radius:var(--radius-md);opacity:0.8;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="font-size:13.5px;">David Kim</strong>
                <span class="badge badge-confirmed" style="font-size:10px;">Post-Op</span>
              </div>
              <p style="font-size:11.5px;color:var(--text-secondary);margin:4px 0 0 0;">ID: #HC-63201 • Stent Followup</p>
              <small style="font-size:10.5px;color:var(--text-muted);">Last activity: Aug 21, 2026</small>
            </div>
          </div>
        </div>

        <!-- Chat Viewport -->
        <div class="dashboard-card" style="height:540px;display:flex;flex-direction:column;">
          <div class="card-header-row" style="padding-bottom:12px;border-bottom:1px solid var(--border-color);">
            <div style="display:flex;align-items:center;gap:10px;">
              <div class="patient-avatar-mini" style="font-size:20px;">👤</div>
              <div>
                <h4 style="font-size:15px;">Alex Morgan (Patient #HC-88291)</h4>
                <span style="font-size:11px;color:var(--success);font-weight:700;">● Active Conversation • Chart Linked</span>
              </div>
            </div>
            <div>
              <button class="btn-secondary btn-sm" id="doctorJumpToReportBtn">📝 Submit Lab Report</button>
            </div>
          </div>

          <div id="doctorChatContainer" style="flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;">
            ${state.messages.map(m => {
              const isDoctor = m.sender === 'doctor';
              return `
                <div style="align-self:${isDoctor ? 'flex-end' : 'flex-start'};max-width:72%;background:${isDoctor ? 'var(--role-primary)' : 'var(--bg-surface-secondary)'};color:${isDoctor ? 'white' : 'var(--text-primary)'};padding:12px 16px;border-radius:var(--radius-md);${!isDoctor ? 'border:1px solid var(--border-color);' : ''}">
                  <strong style="font-size:12px;${isDoctor ? 'opacity:0.95;' : 'color:var(--role-primary);'}">${isDoctor ? 'You (Dr. Sarah Jenkins)' : m.senderName || 'Alex Morgan'}:</strong>
                  <p style="font-size:13px;margin-top:2px;line-height:1.45;">${m.text}</p>
                  <span style="font-size:10px;${isDoctor ? 'opacity:0.8;' : 'color:var(--text-muted);'}display:block;margin-top:4px;">${m.time || 'Today'}</span>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Quick Response Chips -->
          <div style="display:flex;gap:6px;padding:8px 0;overflow-x:auto;border-top:1px solid var(--border-color);">
            <button type="button" class="btn-secondary btn-sm quick-reply-chip" data-reply="Your diagnostic lab results look stable and within normal limits.">✓ Results Normal</button>
            <button type="button" class="btn-secondary btn-sm quick-reply-chip" data-reply="Please continue your current prescription schedule without change.">💊 Maintain Dosage</button>
            <button type="button" class="btn-secondary btn-sm quick-reply-chip" data-reply="Please visit the outpatient clinic next week for blood pressure check.">🏥 Schedule Follow-up</button>
            <button type="button" class="btn-secondary btn-sm quick-reply-chip" data-reply="I have published an updated lab report to your records tab.">📝 Lab Report Published</button>
          </div>

          <form id="doctorSendMsgForm" style="display:flex;gap:10px;padding-top:8px;">
            <input type="text" id="doctorChatInput" placeholder="Type clinical response to Alex Morgan..." style="flex:1;padding:10px 14px;border:1.5px solid var(--border-color);border-radius:var(--radius-md);" required>
            <button type="submit" class="btn-primary">Send Doctor Reply</button>
          </form>
        </div>
      </div>
    `;

    const docChatBox = document.getElementById('doctorChatContainer');
    if (docChatBox) docChatBox.scrollTop = docChatBox.scrollHeight;

    const jumpReportBtn = document.getElementById('doctorJumpToReportBtn');
    if (jumpReportBtn) {
      jumpReportBtn.addEventListener('click', () => {
        state.currentSubtab = 'submit-report';
        renderSidebarNav();
        renderActiveSubtabView();
      });
    }

    const chatInput = document.getElementById('doctorChatInput');
    mainContent.querySelectorAll('.quick-reply-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        if (chatInput) {
          chatInput.value = chip.getAttribute('data-reply');
          chatInput.focus();
        }
      });
    });

    const docForm = document.getElementById('doctorSendMsgForm');
    if (docForm) {
      docForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text) return;

        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        const newMsg = {
          id: Date.now(),
          sender: 'doctor',
          senderName: 'Dr. Sarah Jenkins, MD',
          patientId: 'HC-88291',
          text: text,
          time: 'Today, ' + timeStr
        };

        state.messages.push(newMsg);
        try {
          localStorage.setItem('healthcare_chat_messages', JSON.stringify(state.messages));
        } catch (err) {
          console.error(err);
        }

        if (docChatBox) {
          const msgEl = document.createElement('div');
          msgEl.style.cssText = 'align-self:flex-end;max-width:72%;background:var(--role-primary);color:white;padding:12px 16px;border-radius:var(--radius-md);';
          msgEl.innerHTML = `
            <strong style="font-size:12px;opacity:0.95;">You (Dr. Sarah Jenkins):</strong>
            <p style="font-size:13px;margin-top:2px;line-height:1.45;">${text}</p>
            <span style="font-size:10px;opacity:0.8;display:block;margin-top:4px;">Today, ${timeStr}</span>
          `;
          docChatBox.appendChild(msgEl);
          docChatBox.scrollTop = docChatBox.scrollHeight;
        }

        chatInput.value = '';
        showToast('Message Sent', 'Reply delivered to patient Alex Morgan.', 'success');
      });
    }
  }

  function renderDoctorSchedule() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>🗓️ Doctor Consultation Schedule & Slot Manager</h2>
          <p>Configure weekly availability, open/block outpatient time slots, and toggle on-call shifts.</p>
        </div>
        <div class="view-actions">
          <button class="btn-primary" id="toggleDutyBtn">
            <span>●</span> On-Duty Status: ACTIVE
          </button>
        </div>
      </div>

      <div class="dashboard-card">
        <div class="card-header-row">
          <h3><span>📅</span> Weekly Clinic Slot Roster (Cardiology Room 304)</h3>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:14px;">
          ${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => `
            <div style="background:var(--bg-surface-secondary);border:1px solid var(--border-color);border-radius:var(--radius-md);padding:14px;">
              <h4 style="font-size:14px;margin-bottom:8px;">${day}</h4>
              <p style="font-size:12px;color:var(--text-secondary);margin-bottom:6px;">09:00 AM - 04:00 PM</p>
              <span class="badge badge-confirmed">8 Slots Open</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const dutyBtn = document.getElementById('toggleDutyBtn');
    if (dutyBtn) {
      dutyBtn.addEventListener('click', () => {
        showToast('Shift Updated', 'On-duty clinic availability toggled.', 'success');
      });
    }
  }

  function renderDoctorRxApprovals() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>💊 E-Prescriptions & Refill Approvals Queue</h2>
          <p>Process refill requests submitted by patients and issue digital medication orders.</p>
        </div>
      </div>

      <div class="dashboard-card">
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Requested Medication</th>
                <th>Current Dosage</th>
                <th>Pharmacy Requested</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Alex Morgan</strong><br><small>#HC-88291</small></td>
                <td>Atorvastatin Calcium (Lipitor)</td>
                <td>20 mg (30-day supply)</td>
                <td>HealthCare Plus In-Hospital Pharmacy</td>
                <td>
                  <button class="btn-primary btn-sm doc-approve-rx-btn">✓ Approve 30-Day Refill</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    mainContent.querySelectorAll('.doc-approve-rx-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.textContent = '✓ Approved & Sent';
        btn.disabled = true;
        btn.classList.replace('btn-primary', 'btn-secondary');
        showToast('Prescription Approved', 'E-Prescription transmitted to hospital pharmacy system.', 'success');
      });
    });
  }

  function renderDoctorReferrals() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>📞 Inter-Department Referrals & Consult Queries</h2>
          <p>Second opinions, surgical clearances, and inter-department communications.</p>
        </div>
      </div>

      <div class="dashboard-card">
        <div style="background:var(--bg-surface-secondary);border:1px solid var(--border-color);border-radius:var(--radius-md);padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h4 style="font-size:15px;">Cardiac Surgical Clearance Request</h4>
            <span class="badge badge-emergency">High Priority</span>
          </div>
          <p style="font-size:13px;color:var(--text-secondary);margin:6px 0;">From: Dr. Michael Reynolds (Orthopedics) • Patient: James Wilson (Pre-Op Total Hip Replacement)</p>
          <p style="font-size:12.5px;">"Requesting formal cardiac risk assessment and ECG/Echo clearance for elective total hip arthroplasty on Aug 28."</p>
          <button class="btn-primary btn-sm" style="margin-top:10px;" id="clearanceSignBtn">✍️ Sign Cardiac Clearance</button>
        </div>
      </div>
    `;

    const clBtn = document.getElementById('clearanceSignBtn');
    if (clBtn) {
      clBtn.addEventListener('click', () => {
        showToast('Clearance Issued', 'Cardiac Pre-Op surgical clearance signed and sent to Orthopedics.', 'success');
      });
    }
  }

  // =========================================================================
  // 9. ADMIN ROLE VIEWS
  // =========================================================================

  function renderAdminExecutiveCockpit() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>🏢 Hospital Command Center & Executive Cockpit</h2>
          <p>Director Marcus Vance • HealthCare Plus Central Hospital Operations</p>
        </div>
        <div class="view-actions">
          <button class="btn-danger" id="openBroadcastModalBtn">
            <span>🚨</span> Trigger Emergency Broadcast Alert
          </button>
          <button class="btn-primary" id="openAddStaffModalBtn">
            <span>➕</span> Add Hospital Staff
          </button>
        </div>
      </div>

      <!-- Enterprise KPIs -->
      <div class="kpi-grid">
        <div class="kpi-card" id="adminKpiWards" style="cursor:pointer;" title="Click to manage Hospital Wards">
          <div class="kpi-icon">🏥</div>
          <div class="kpi-data">
            <h3>86%</h3>
            <p>Overall Bed Occupancy ➔</p>
            <span class="kpi-trend trend-up">27/32 Beds Occupied</span>
          </div>
        </div>

        <div class="kpi-card" id="adminKpiFinancials" style="cursor:pointer;" title="Click to open Financials">
          <div class="kpi-icon">💰</div>
          <div class="kpi-data">
            <h3>$48,250</h3>
            <p>Today's Billing Volume ➔</p>
            <span class="kpi-trend trend-up">↑ 12% vs Daily Target</span>
          </div>
        </div>

        <div class="kpi-card" id="adminKpiStaff" style="cursor:pointer;" title="Click to manage Staff Roster">
          <div class="kpi-icon">👨‍⚕️</div>
          <div class="kpi-data">
            <h3>42 / 50</h3>
            <p>Medical Staff On Duty ➔</p>
            <span class="kpi-trend trend-up">Full Shift Coverage</span>
          </div>
        </div>

        <div class="kpi-card" id="adminKpiMaster" style="cursor:pointer;" title="Click to open Master Schedule">
          <div class="kpi-icon">🚑</div>
          <div class="kpi-data">
            <h3>12 min</h3>
            <p>Master Appointments Roster ➔</p>
            <span class="kpi-trend trend-down">Benchmark: &lt; 15 min</span>
          </div>
        </div>
      </div>

      <!-- Bed Allocation & Department Real-time Matrix -->
      <div class="dashboard-grid-2">
        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>🏥</span> Department Capacity Breakdown</h3>
            <a href="#" class="text-btn" id="viewWardsLink">Manage Wards</a>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            ${state.wards.map(w => {
              const pct = Math.round((w.occupiedBeds / w.totalBeds) * 100);
              return `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:4px;">
                    <span>${w.name}</span>
                    <span>${w.occupiedBeds} / ${w.totalBeds} Beds (${pct}%)</span>
                  </div>
                  <div style="background:var(--bg-surface-secondary);height:8px;border-radius:4px;overflow:hidden;">
                    <div style="background:${pct > 80 ? 'var(--danger)' : 'var(--role-primary)'};width:${pct}%;height:100%;"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>🛡️</span> Live Hospital Audit Activity Feed</h3>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;font-size:12.5px;">
            <div style="padding:8px;background:var(--bg-surface-secondary);border-radius:var(--radius-sm);">
              <strong>Dr. Sarah Jenkins:</strong> Signed off Diagnostic Report LAB-9021.
              <span style="font-size:10px;color:var(--text-muted);display:block;">3 min ago</span>
            </div>
            <div style="padding:8px;background:var(--bg-surface-secondary);border-radius:var(--radius-sm);">
              <strong>Admin Dispatch:</strong> Admitted patient to ICU Bed #2.
              <span style="font-size:10px;color:var(--text-muted);display:block;">15 min ago</span>
            </div>
            <div style="padding:8px;background:var(--bg-surface-secondary);border-radius:var(--radius-sm);">
              <strong>Billing System:</strong> Insurance Claim #CLM-89201 processed ($235.00).
              <span style="font-size:10px;color:var(--text-muted);display:block;">32 min ago</span>
            </div>
          </div>
        </div>
      </div>
    `;

    const bCastBtn = document.getElementById('openBroadcastModalBtn');
    if (bCastBtn) bCastBtn.addEventListener('click', () => openModal('modalEmergencyBroadcast'));

    const addStaffBtn = document.getElementById('openAddStaffModalBtn');
    if (addStaffBtn) addStaffBtn.addEventListener('click', () => openModal('modalAddStaff'));

    const viewWards = document.getElementById('viewWardsLink');
    if (viewWards) viewWards.addEventListener('click', (e) => {
      e.preventDefault();
      state.currentSubtab = 'wards';
      renderSidebarNav();
      renderActiveSubtabView();
    });

    const adminKpiWards = document.getElementById('adminKpiWards');
    if (adminKpiWards) adminKpiWards.addEventListener('click', () => {
      state.currentSubtab = 'wards';
      renderSidebarNav();
      renderActiveSubtabView();
    });

    const adminKpiFinancials = document.getElementById('adminKpiFinancials');
    if (adminKpiFinancials) adminKpiFinancials.addEventListener('click', () => {
      state.currentSubtab = 'financials';
      renderSidebarNav();
      renderActiveSubtabView();
    });

    const adminKpiStaff = document.getElementById('adminKpiStaff');
    if (adminKpiStaff) adminKpiStaff.addEventListener('click', () => {
      state.currentSubtab = 'staff';
      renderSidebarNav();
      renderActiveSubtabView();
    });

    const adminKpiMaster = document.getElementById('adminKpiMaster');
    if (adminKpiMaster) adminKpiMaster.addEventListener('click', () => {
      state.currentSubtab = 'master-schedule';
      renderSidebarNav();
      renderActiveSubtabView();
    });
  }

  function renderAdminStaffDirectory() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>👥 Staff, Physicians & Employee Roster</h2>
          <p>Manage hospital personnel, license verifications, departmental assignments, and shift statuses.</p>
        </div>
        <div class="view-actions">
          <button class="btn-primary" id="openAddStaffModalBtn2">
            <span>➕</span> Register New Staff Member
          </button>
        </div>
      </div>

      <div class="dashboard-card">
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Staff ID</th>
                <th>Employee Name</th>
                <th>Designation</th>
                <th>Department</th>
                <th>License / Credentials</th>
                <th>Duty Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${state.staffList.map(stf => `
                <tr>
                  <td><strong>${stf.id}</strong></td>
                  <td><strong>${stf.name}</strong></td>
                  <td>${stf.role}</td>
                  <td>${stf.dept}</td>
                  <td><code>${stf.license}</code></td>
                  <td><span class="badge badge-confirmed">${stf.status}</span></td>
                  <td>
                    <button class="btn-secondary btn-sm edit-staff-btn" data-stf-id="${stf.id}">Edit Role</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const addStaffBtn = document.getElementById('openAddStaffModalBtn2');
    if (addStaffBtn) addStaffBtn.addEventListener('click', () => openModal('modalAddStaff'));

    mainContent.querySelectorAll('.edit-staff-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-stf-id');
        showToast('Staff Management', `Editing credentials for ${id}.`, 'info');
      });
    });
  }

  function renderAdminWardsBedGrid() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>🏥 Interactive Wards & Bed Capacity Manager</h2>
          <p>Real-time inpatient bed tracker. Click any bed to toggle status between Available, Occupied, and Maintenance.</p>
        </div>
      </div>

      <div class="wards-container">
        ${state.wards.map((w, wIdx) => `
          <div class="ward-card">
            <div class="ward-header">
              <span class="ward-title">${w.name}</span>
              <span class="ward-occupancy">${w.occupiedBeds} / ${w.totalBeds} Occupied</span>
            </div>
            <div class="beds-grid">
              ${w.beds.map((b, bIdx) => `
                <div class="bed-item ${b.status}" data-ward-idx="${wIdx}" data-bed-idx="${bIdx}" title="Click to toggle status">
                  <span class="bed-icon">${b.status === 'occupied' ? '🛌' : b.status === 'available' ? '🟢' : '🧹'}</span>
                  <span class="bed-number">${b.number}</span>
                  <span class="bed-patient-hint">${b.patient}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;

    // Click interactive bed toggle
    mainContent.querySelectorAll('.bed-item').forEach(el => {
      el.addEventListener('click', () => {
        const wIdx = parseInt(el.getAttribute('data-ward-idx'));
        const bIdx = parseInt(el.getAttribute('data-bed-idx'));
        const bed = state.wards[wIdx].beds[bIdx];

        if (bed.status === 'available') {
          bed.status = 'occupied';
          bed.patient = 'Admitted Patient';
          state.wards[wIdx].occupiedBeds++;
        } else if (bed.status === 'occupied') {
          bed.status = 'maintenance';
          bed.patient = 'Sanitizing';
          state.wards[wIdx].occupiedBeds--;
        } else {
          bed.status = 'available';
          bed.patient = 'Ready for Admit';
        }

        showToast('Bed Status Updated', `${bed.number} status changed to ${bed.status.toUpperCase()}.`, 'success');
        renderAdminWardsBedGrid();
      });
    });
  }

  function renderAdminMasterAppointments() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>📑 Master Hospital Appointment Schedule</h2>
          <p>Complete hospital-wide reservation roster across all medical departments.</p>
        </div>
      </div>

      <div class="dashboard-card">
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Patient Name</th>
                <th>Assigned Specialist</th>
                <th>Department</th>
                <th>Date & Slot</th>
                <th>Mode</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${state.appointments.map(a => `
                <tr>
                  <td><strong>${a.id}</strong></td>
                  <td><strong>${a.patientName}</strong></td>
                  <td>${a.doctorName}</td>
                  <td>${a.department}</td>
                  <td>${a.date} (${a.time})</td>
                  <td><span class="badge ${a.type.includes('In-Person') ? 'badge-in-person' : 'badge-confirmed'}">${a.type}</span></td>
                  <td><span class="badge badge-confirmed">${a.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderAdminFinancials() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>💰 Hospital Financials & Insurance Claims</h2>
          <p>Revenue distribution, automated payer claim processing, and transaction logs.</p>
        </div>
      </div>

      <div class="dashboard-grid-2">
        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>🛡️</span> Pending Insurance Payer Claims</h3>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div style="background:var(--bg-surface-secondary);border:1px solid var(--border-color);border-radius:var(--radius-md);padding:14px;display:flex;justify-content:space-between;align-items:center;">
              <div>
                <strong>Claim #CLM-88210 - Aetna Payer</strong>
                <p style="font-size:12px;color:var(--text-secondary);margin:2px 0;">Patient: Alex Morgan • Cardiology & Lab Diagnostic</p>
                <strong style="color:var(--success);font-size:14px;">Claim Value: $235.00</strong>
              </div>
              <button class="btn-primary btn-sm approve-claim-btn">✓ Approve Claim</button>
            </div>

            <div style="background:var(--bg-surface-secondary);border:1px solid var(--border-color);border-radius:var(--radius-md);padding:14px;display:flex;justify-content:space-between;align-items:center;">
              <div>
                <strong>Claim #CLM-88211 - BlueCross Payer</strong>
                <p style="font-size:12px;color:var(--text-secondary);margin:2px 0;">Patient: Elena Rostova • Emergency Care Observation</p>
                <strong style="color:var(--success);font-size:14px;">Claim Value: $1,420.00</strong>
              </div>
              <button class="btn-primary btn-sm approve-claim-btn">✓ Approve Claim</button>
            </div>
          </div>
        </div>

        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>📊</span> Department Revenue Share Today</h3>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px;font-size:13px;">
            <div>
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                <span>Surgery & Procedures ($22,400)</span>
                <strong>46%</strong>
              </div>
              <div style="background:var(--bg-surface-secondary);height:6px;border-radius:3px;overflow:hidden;">
                <div style="background:#7c3aed;width:46%;height:100%;"></div>
              </div>
            </div>

            <div>
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                <span>Cardiology & Catheterization ($14,200)</span>
                <strong>29%</strong>
              </div>
              <div style="background:var(--bg-surface-secondary);height:6px;border-radius:3px;overflow:hidden;">
                <div style="background:#4f46e5;width:29%;height:100%;"></div>
              </div>
            </div>

            <div>
              <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                <span>Diagnostics, Imaging & Pharmacy ($11,650)</span>
                <strong>25%</strong>
              </div>
              <div style="background:var(--bg-surface-secondary);height:6px;border-radius:3px;overflow:hidden;">
                <div style="background:#0284c7;width:25%;height:100%;"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    mainContent.querySelectorAll('.approve-claim-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        showToast('Claim Settled', 'Insurance payer reimbursement authorized and reconciled.', 'success');
      });
    });
  }

  function renderAdminPharmacyInventory() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>📦 Hospital Pharmacy & Medical Supply Inventory</h2>
          <p>Pharmaceutical supplies, automated low-stock warnings, and purchase orders.</p>
        </div>
      </div>

      <div class="dashboard-card">
        <div class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Supply / Medication</th>
                <th>Category</th>
                <th>In Stock Level</th>
                <th>Minimum Threshold</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Normal Saline 0.9% (1000 mL)</strong></td>
                <td>IV Fluids & Solutions</td>
                <td>45 Bags</td>
                <td>100 Bags</td>
                <td><span class="badge badge-emergency">⚠️ Low Stock</span></td>
                <td><button class="btn-primary btn-sm reorder-btn">⚡ Reorder</button></td>
              </tr>
              <tr>
                <td><strong>Atorvastatin 20mg Tablets</strong></td>
                <td>Pharmaceuticals</td>
                <td>1,200 Tablets</td>
                <td>400 Tablets</td>
                <td><span class="badge badge-confirmed">Adequate</span></td>
                <td><button class="btn-secondary btn-sm reorder-btn">Reorder</button></td>
              </tr>
              <tr>
                <td><strong>Disposable Sterile Surgical Gloves (Size 7.5)</strong></td>
                <td>Surgical PPE</td>
                <td>20 Boxes</td>
                <td>50 Boxes</td>
                <td><span class="badge badge-emergency">⚠️ Low Stock</span></td>
                <td><button class="btn-primary btn-sm reorder-btn">⚡ Reorder</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    mainContent.querySelectorAll('.reorder-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        showToast('Purchase Order Created', 'Automated PO generated and dispatched to medical distributor.', 'success');
      });
    });
  }

  function renderAdminSystemSettings() {
    mainContent.innerHTML = `
      <div class="view-header">
        <div class="view-title-group">
          <h2>⚙️ System Settings, Security & Emergency Broadcast</h2>
          <p>Audit logging, HIPAA 256-bit encryption compliance, and emergency alert broadcast center.</p>
        </div>
      </div>

      <div class="dashboard-grid-2">
        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>🚨</span> Hospital Broadcast Center</h3>
          </div>
          <p style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;">Trigger instant broadcast warnings across all patient and staff dashboards simultaneously.</p>
          <button class="btn-danger" id="triggerBroadcastFromSettingsBtn">
            📢 Open Emergency Broadcast Modal
          </button>
        </div>

        <div class="dashboard-card">
          <div class="card-header-row">
            <h3><span>🔒</span> HIPAA Security & Compliance</h3>
          </div>
          <div style="font-size:13px;display:flex;flex-direction:column;gap:8px;">
            <p>✓ Database Encryption: AES-256 Enabled</p>
            <p>✓ SSL / TLS 1.3 Transport Security: Active</p>
            <p>✓ Role-Based Access Control (RBAC): Enforced</p>
            <p>✓ Daily Offsite Backup: Verified (Today 04:00 AM)</p>
          </div>
        </div>
      </div>
    `;

    const bBtn = document.getElementById('triggerBroadcastFromSettingsBtn');
    if (bBtn) bBtn.addEventListener('click', () => openModal('modalEmergencyBroadcast'));
  }

  // =========================================================================
  // 10. MODAL WORKFLOWS & FORM HANDLERS
  // =========================================================================

  // Generic modal openers/closers
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.getAttribute('data-close-modal');
      closeModal(modalId);
    });
  });

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('show');
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.remove('show');
  }

  // Book Appointment Form
  const bookForm = document.getElementById('bookAppointmentForm');
  if (bookForm) {
    bookForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const doctor = document.getElementById('bookDoctorSelect').value;
      const dept = document.getElementById('bookDeptSelect').value;
      const date = document.getElementById('bookDateInput').value || '2026-08-27';
      const time = document.getElementById('bookTimeSelect').value;
      const type = document.getElementById('bookTypeSelect').value;
      const reason = document.getElementById('bookReasonInput').value || 'Consultation';

      const newApt = {
        id: 'APT-' + Math.floor(100 + Math.random() * 900),
        patientName: 'Alex Morgan',
        patientId: 'HC-88291',
        doctorName: doctor,
        department: dept,
        date: date,
        time: time,
        type: type,
        status: 'Confirmed',
        reason: reason
      };

      state.appointments.unshift(newApt);
      closeModal('modalBookAppointment');
      bookForm.reset();
      showToast('Appointment Reserved!', `Your booking (${newApt.id}) with ${doctor} is confirmed for ${date} at ${time}.`, 'success');
      renderActiveSubtabView();
    });
  }

  // Request Refill Form
  const refillForm = document.getElementById('requestRefillForm');
  if (refillForm) {
    refillForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const med = document.getElementById('refillMedSelect').value;
      closeModal('modalRequestRefill');
      refillForm.reset();
      showToast('Refill Submitted', `Request for ${med} transmitted to pharmacy for doctor sign-off.`, 'success');
    });
  }

  // Pay Bill Form
  const payForm = document.getElementById('payBillForm');
  if (payForm) {
    payForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const invId = document.getElementById('payInvoiceId').textContent;
      const inv = state.invoices.find(i => i.id === invId);
      if (inv) {
        inv.status = 'Paid';
        inv.patientDue = '$0.00';
      }
      closeModal('modalPayBill');
      showToast('Payment Processed ($45.00)', `Transaction #TXN-2026-${Math.floor(1000+Math.random()*9000)} approved. Official receipt downloaded.`, 'success');
      renderActiveSubtabView();
    });
  }

  // Doctor SOAP Form
  const soapForm = document.getElementById('soapConsultationForm');
  if (soapForm) {
    soapForm.addEventListener('submit', (e) => {
      e.preventDefault();
      closeModal('modalSoapConsultation');
      showToast('SOAP Record Saved', 'Clinical encounter notes signed and committed to electronic health record.', 'success');
    });
  }

  // Add Staff Form (Admin)
  const addStaffForm = document.getElementById('addStaffForm');
  if (addStaffForm) {
    addStaffForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('staffFullName').value;
      const role = document.getElementById('staffRoleSelect').value;
      const dept = document.getElementById('staffDepartment').value;
      const lic = document.getElementById('staffLicense').value;

      state.staffList.push({
        id: 'STF-' + Math.floor(100 + Math.random() * 900),
        name: name,
        role: role,
        dept: dept,
        license: lic,
        status: 'Active (On-Duty)'
      });

      closeModal('modalAddStaff');
      addStaffForm.reset();
      showToast('Staff Member Registered', `${name} successfully added to ${dept} roster.`, 'success');
      renderActiveSubtabView();
    });
  }

  // Emergency Broadcast Form (Admin)
  const broadcastForm = document.getElementById('emergencyBroadcastForm');
  if (broadcastForm) {
    broadcastForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const level = document.getElementById('broadcastLevel').value;
      const msg = document.getElementById('broadcastMessage').value;

      if (globalAlertBanner) {
        globalAlertBanner.className = `hospital-alert-banner ${level}`;
        const alertMsgEl = document.getElementById('globalAlertMsg');
        if (alertMsgEl) alertMsgEl.textContent = msg;
        globalAlertBanner.style.display = 'flex';
      }

      closeModal('modalEmergencyBroadcast');
      showToast('🚨 Alert Broadcasted', 'Hospital alert banner pushed to all portal terminals.', 'danger');
    });
  }

  // Log Vitals Form
  const logVitalsForm = document.getElementById('logVitalsForm');
  if (logVitalsForm) {
    logVitalsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const bpSys = document.getElementById('vitalBpSystolic').value || '120';
      const bpDia = document.getElementById('vitalBpDiastolic').value || '80';
      const hr = document.getElementById('vitalHeartRate').value || '72';
      const gluc = document.getElementById('vitalGlucose').value || '94';
      const oxy = document.getElementById('vitalOxygen').value || '98';

      const sysNum = parseInt(bpSys);
      const bpStatus = (sysNum > 135 || parseInt(bpDia) > 88) ? 'warning' : 'normal';
      const hrNum = parseInt(hr);
      const hrStatus = (hrNum > 100 || hrNum < 60) ? 'warning' : 'normal';
      const glucNum = parseInt(gluc);
      const glucStatus = (glucNum > 130) ? 'warning' : 'normal';
      const oxyNum = parseInt(oxy);
      const oxyStatus = (oxyNum < 95) ? 'warning' : 'normal';

      state.vitals.bloodPressure = { label: 'Blood Pressure', value: `${bpSys}/${bpDia}`, unit: 'mmHg', status: bpStatus, icon: '🩸' };
      state.vitals.heartRate = { label: 'Heart Rate', value: `${hr}`, unit: 'bpm', status: hrStatus, icon: '❤️' };
      state.vitals.glucose = { label: 'Glucose Level', value: `${gluc}`, unit: 'mg/dL', status: glucStatus, icon: '💉' };
      state.vitals.oxygen = { label: 'Oxygen (SpO2)', value: `${oxy}`, unit: '%', status: oxyStatus, icon: '🫁' };

      closeModal('modalLogVitals');
      logVitalsForm.reset();
      showToast('Telemetry Synchronized', `Vitals updated (${bpSys}/${bpDia} mmHg, ${hr} bpm, ${gluc} mg/dL, ${oxy}% SpO2) and committed to clinical EMR.`, 'success');
      renderActiveSubtabView();
    });
  }

  // Telehealth Call Controls
  const telehealthMuteBtn = document.getElementById('telehealthMuteBtn');
  if (telehealthMuteBtn) {
    let muted = false;
    telehealthMuteBtn.addEventListener('click', () => {
      muted = !muted;
      telehealthMuteBtn.textContent = muted ? '🔇 Unmute Mic' : '🎤 Mute Mic';
      telehealthMuteBtn.style.background = muted ? '#ef4444' : '';
      telehealthMuteBtn.style.color = muted ? '#ffffff' : '';
      showToast('Microphone Status', muted ? 'Microphone muted for consultation.' : 'Microphone unmuted.', 'info');
    });
  }

  const telehealthCamBtn = document.getElementById('telehealthCamBtn');
  if (telehealthCamBtn) {
    let camOff = false;
    telehealthCamBtn.addEventListener('click', () => {
      camOff = !camOff;
      telehealthCamBtn.textContent = camOff ? '📷 Enable Camera' : '📹 Toggle Camera';
      telehealthCamBtn.style.background = camOff ? '#64748b' : '';
      telehealthCamBtn.style.color = camOff ? '#ffffff' : '';
      showToast('Camera Feed', camOff ? 'Video camera paused.' : 'HD Video camera active.', 'info');
    });
  }

  // Dismiss global alert banner
  if (closeAlertBannerBtn) {
    closeAlertBannerBtn.addEventListener('click', () => {
      if (globalAlertBanner) globalAlertBanner.style.display = 'none';
    });
  }

  // Emergency button in header
  if (headerEmergencyBtn) {
    headerEmergencyBtn.addEventListener('click', () => {
      if (state.currentRole === 'admin') {
        openModal('modalEmergencyBroadcast');
      } else {
        showToast('24/7 Emergency Line', 'Connecting to Rapid Trauma Team (+1 555-999-9999)...', 'danger');
      }
    });
  }

  // Report Modal Generator
  function showLabReportModal(rep) {
    const titleEl = document.getElementById('reportModalTitle');
    const contentEl = document.getElementById('reportModalContent');
    if (titleEl) titleEl.textContent = rep.title;

    if (contentEl) {
      contentEl.innerHTML = `
        <div class="report-header-banner">
          <div>
            <h3 style="font-size:18px;font-weight:800;color:var(--role-primary);">HealthCare Plus Central Pathology Lab</h3>
            <p style="font-size:12px;color:var(--text-muted);">Accredited CAP / CLIA Diagnostic Facility</p>
          </div>
          <div style="text-align:right;">
            <div style="font-size:13px;font-weight:700;">REPORT ID: ${rep.id}</div>
            <div style="font-size:12px;color:var(--text-secondary);">Date: ${rep.date}</div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:10px;background:var(--bg-surface-secondary);padding:12px;border-radius:var(--radius-md);margin-bottom:16px;font-size:12.5px;">
          <div>Patient: <strong>${rep.patientName || 'Alex Morgan'}</strong></div>
          <div>ID: <strong>${rep.patientId || '#HC-88291'}</strong></div>
          <div>Age / Sex: <strong>${rep.patientInfo || '34 / Male'}</strong></div>
          <div>Ordering Doctor: <strong>${rep.doctor}</strong></div>
          <div>Specimen: <strong>${rep.specimen || 'Serum / Venous Blood'}</strong></div>
          <div>Status: <strong style="${rep.flag && (rep.flag.includes('Critical') || rep.flag.includes('Action')) ? 'color:var(--danger);' : 'color:var(--success);'}">${rep.status}</strong></div>
        </div>

        <table class="report-table">
          <thead>
            <tr>
              <th>Diagnostic Test Analyte</th>
              <th>Observed Result</th>
              <th>Standard Reference Interval</th>
              <th>Flag</th>
            </tr>
          </thead>
          <tbody>
            ${rep.details.map(d => {
              const isNormal = !d.status || d.status.toLowerCase() === 'normal' || d.status.toLowerCase() === 'optimal';
              const color = isNormal ? 'var(--success)' : (d.status.toLowerCase() === 'critical' ? 'var(--danger)' : 'var(--warning)');
              const icon = isNormal ? '✓' : '⚠️';
              return `
                <tr>
                  <td><strong>${d.test}</strong></td>
                  <td><strong>${d.result}</strong></td>
                  <td>${d.refRange}</td>
                  <td><span style="color:${color};font-weight:700;">${icon} ${d.status}</span></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div style="margin-top:16px;padding:12px;background:var(--bg-surface-secondary);border-radius:var(--radius-md);font-size:12px;">
          <strong>Clinical Interpretation Notes:</strong>
          <p style="margin-top:2px;color:var(--text-secondary);">${rep.notes || 'Analytes reflect optimal metabolic regulation and normal cardiac biomarker profile. Continue standard preventive care.'}</p>
        </div>
      `;
    }

    openModal('modalViewLabReport');
  }

  // Print & PDF simulations
  const printRepBtn = document.getElementById('printReportBtn');
  if (printRepBtn) {
    printRepBtn.addEventListener('click', () => {
      window.print();
    });
  }

  const downloadRepPdf = document.getElementById('downloadReportPdfBtn');
  if (downloadRepPdf) {
    downloadRepPdf.addEventListener('click', () => {
      showToast('PDF Generated', 'Official signed diagnostic lab report PDF downloaded.', 'success');
    });
  }

  // =========================================================================
  // 11. NOTIFICATIONS & DROPDOWN MANAGEMENT
  // =========================================================================

  function renderNotifications() {
    if (!notificationsList) return;
    notificationsList.innerHTML = state.notifications.map(n => `
      <div class="notif-item ${n.unread ? 'unread' : ''}">
        <div class="notif-icon">${n.icon}</div>
        <div class="notif-text">
          <h5>${n.title}</h5>
          <p>${n.desc}</p>
          <span class="notif-time">${n.time}</span>
        </div>
      </div>
    `).join('');

    const unreadCount = state.notifications.filter(n => n.unread).length;
    const badgeEl = document.getElementById('unreadNotifCount');
    if (badgeEl) {
      badgeEl.textContent = unreadCount;
      badgeEl.style.display = unreadCount > 0 ? 'flex' : 'none';
    }
  }

  renderNotifications();

  if (notificationsBtn && notificationsDropdown) {
    notificationsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notificationsDropdown.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
      if (!notificationsDropdown.contains(e.target) && e.target !== notificationsBtn) {
        notificationsDropdown.classList.remove('show');
      }
    });
  }

  if (markAllReadBtn) {
    markAllReadBtn.addEventListener('click', () => {
      state.notifications.forEach(n => n.unread = false);
      renderNotifications();
      showToast('Notifications Updated', 'All notifications marked as read.', 'info');
    });
  }

  // =========================================================================
  // 12. SIDEBAR TOGGLE & THEME MANAGEMENT
  // =========================================================================

  if (sidebarToggleBtn && appSidebar) {
    sidebarToggleBtn.addEventListener('click', () => {
      appSidebar.classList.toggle('open');
    });
  }

  function initTheme() {
    document.body.setAttribute('data-theme', state.theme);
    if (themeToggleBtn) {
      themeToggleBtn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
    }
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('healthcare_theme', state.theme);
      initTheme();
      showToast('Theme Changed', `Switched to ${state.theme.toUpperCase()} mode.`, 'info');
    });
  }

  // =========================================================================
  // 13. TOAST NOTIFICATION ENGINE
  // =========================================================================

  function showToast(title, message, type = 'info') {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const iconMap = {
      success: '✓',
      warning: '⚠️',
      danger: '✕',
      info: 'ℹ️'
    };

    toast.innerHTML = `
      <div class="toast-icon">${iconMap[type] || 'ℹ️'}</div>
      <div class="toast-body">
        <h5>${title}</h5>
        <p>${message}</p>
      </div>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'toastIn 0.3s reverse forwards';
      setTimeout(() => toast.remove(), 300);
    }, 3800);
  }

});
