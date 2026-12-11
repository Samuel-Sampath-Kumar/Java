<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ page import="com.healthcareplus.model.User"%>
<%
    User currentUser = (User) session.getAttribute("currentUser");
    if (currentUser == null) {
        currentUser = new User("alex_morgan", "Password123!", "alex.morgan@healthcareplus.com", "patient", "Alex Morgan", "+1-555-0192", "1992-05-14");
    }
    String userRole = (currentUser.getRole() != null) ? currentUser.getRole().toLowerCase() : "patient";
    String displayName = (currentUser.getFullName() != null && !currentUser.getFullName().isEmpty()) ? currentUser.getFullName() : currentUser.getUsername();
    String sessionId = session.getId();

    // Server-Side RBAC Guard: Restrict role parameter access
    String requestedRole = request.getParameter("role");
    if (requestedRole != null) {
        requestedRole = requestedRole.trim().toLowerCase();
        if ("patient".equals(userRole) && !requestedRole.equals("patient")) {
            response.sendRedirect(request.getContextPath() + "/dashboard.jsp?role=patient&denied=true");
            return;
        } else if ("doctor".equals(userRole) && "admin".equals(requestedRole)) {
            response.sendRedirect(request.getContextPath() + "/dashboard.jsp?role=doctor&denied=true");
            return;
        }
    }
    String activeWorkspaceRole = (requestedRole != null && !requestedRole.isEmpty()) ? requestedRole : userRole;
    if ("patient".equals(userRole)) activeWorkspaceRole = "patient";
    else if ("doctor".equals(userRole) && "admin".equals(activeWorkspaceRole)) activeWorkspaceRole = "doctor";
%>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="HealthCare Plus - Unified Hospital Reservation & Clinical Management Portal">
  <meta name="theme-color" content="#0284c7">
  <title>HealthCare Plus - Hospital Dashboard</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/dashboard-styles.css?v=15.0">
</head>
<body class="role-<%= activeWorkspaceRole %>" data-theme="light">
  <!-- Global App Wrapper -->
  <div class="app-layout">
    
    <!-- Top Navigation Header -->
    <header class="app-header">
      <div class="header-left">
        <button class="sidebar-toggle-btn" id="sidebarToggleBtn" aria-label="Toggle navigation menu">
          ☰
        </button>
        <a href="index.jsp" class="app-logo">
          <span class="logo-icon">🏥</span>
          <span class="logo-text">HealthCare Plus</span>
        </a>
      </div>

      <div class="header-right" style="display:flex !important; align-items:center !important; flex-wrap:nowrap !important; flex-shrink:0 !important; gap:8px !important; margin-left:auto !important;">
        <!-- Mode Switch: Toggle between JSP Server Mode and Static HTML Mode -->
        <a href="http://localhost/Java%20Wp/dashboard.html?role=<%= activeWorkspaceRole %>" class="header-action-btn mode-switch-btn" title="Switch to Static Client-Side HTML/SPA Mode (Apache / File)" style="text-decoration:none; display:inline-flex !important; align-items:center !important; gap:6px; font-size:12px; font-weight:700; background:linear-gradient(135deg, rgba(16,185,129,0.15), rgba(5,150,105,0.22)); color:#059669; border:1.5px solid rgba(16,185,129,0.4); border-radius:9999px; padding:6px 14px !important; white-space:nowrap !important; flex-shrink:0 !important; width:auto !important; min-width:max-content !important; height:36px !important; line-height:1 !important;">
          🌐 <span>HTML Mode</span>
        </a>

        <!-- Active Java EE Server Badge -->
        <div class="header-server-badge" style="display:inline-flex !important; align-items:center !important; gap:6px; font-size:11.5px; font-weight:700; background:rgba(2,132,199,0.1); color:#0284c7; padding:6px 12px !important; border-radius:8px; border:1px solid rgba(2,132,199,0.25); white-space:nowrap !important; flex-shrink:0 !important; width:auto !important; min-width:max-content !important; height:36px !important; line-height:1 !important;">
          <span>☕</span> <span>Tomcat: <%= sessionId.substring(0, Math.min(sessionId.length(), 6)) %>...</span>
        </div>

        <% if ("admin".equals(userRole)) { %>
        <!-- Database & Credentials Console (Visible strictly to Administrators) -->
        <a href="http://localhost/Java%20Wp/user_manager.php" class="header-action-btn has-text" id="headerDbUsersBtn" title="View Database Tables & User Passwords (Admin Access)" style="text-decoration:none; display:inline-flex !important; align-items:center !important; gap:6px; font-size:12px; font-weight:700; color:#38bdf8; background:rgba(2,132,199,0.1); border:1px solid rgba(56,189,248,0.3); border-radius:8px; padding:6px 12px !important; white-space:nowrap !important; flex-shrink:0 !important; width:auto !important; min-width:max-content !important; height:36px !important; line-height:1 !important;">
          🗄️ <span>DB & Users</span>
        </a>
        <% } %>

        <!-- Emergency SOS / Broadcast quick badge -->
        <button class="header-action-btn emergency-btn" id="headerEmergencyBtn" title="Emergency Services / Hospital Alert">
          🚨 <span class="btn-text-hide-mobile">Emergency</span>
        </button>

        <!-- Theme Mode Toggle -->
        <button class="header-action-btn" id="themeToggleBtn" title="Toggle Dark / Light Mode" aria-label="Toggle Theme">
          🌙
        </button>

        <!-- Notifications Dropdown Trigger -->
        <div class="dropdown-wrapper">
          <button class="header-action-btn has-badge" id="notificationsBtn" title="Notifications" aria-label="View notifications">
            🔔
            <span class="notification-badge" id="unreadNotifCount">3</span>
          </button>
          <div class="dropdown-panel notifications-panel" id="notificationsDropdown">
            <div class="panel-header">
              <h3>Notifications & Alerts</h3>
              <button class="text-btn" id="markAllReadBtn">Mark all read</button>
            </div>
            <div class="panel-list" id="notificationsList">
              <!-- Dynamically populated -->
            </div>
          </div>
        </div>

        <!-- User Profile Menu -->
        <div class="user-profile-menu">
          <div class="user-avatar" id="headerUserAvatar">👤</div>
          <div class="user-meta">
            <span class="user-name" id="headerUserName">Alex Morgan</span>
            <span class="user-role-badge" id="headerUserRoleBadge">Patient Portal</span>
          </div>
          <a href="${pageContext.request.contextPath}/logout" class="logout-btn" id="logoutBtn" title="Sign Out of Java Session">
            🚪
          </a>
        </div>
      </div>
    </header>

    <!-- Hospital Alert Banner (Dismissible or triggered by Admin) -->
    <div class="hospital-alert-banner" id="globalAlertBanner" style="display: none;">
      <div class="alert-content">
        <span class="alert-icon">⚠️</span>
        <span class="alert-msg" id="globalAlertMsg">Notice: Scheduled Maintenance on MRI Suite 2 today from 20:00 to 22:00. Emergency services remain unaffected.</span>
      </div>
      <button class="alert-close-btn" id="closeAlertBannerBtn">✕</button>
    </div>

    <!-- Main Content Container -->
    <div class="app-body">
      
      <!-- Role-Tailored Sidebar -->
      <aside class="app-sidebar" id="appSidebar">
        <div class="sidebar-user-card">
          <div class="sidebar-avatar" id="sidebarAvatar">👤</div>
          <div class="sidebar-user-details">
            <h4 id="sidebarUserName">Alex Morgan</h4>
            <p id="sidebarUserSub">ID: #HC-88291</p>
            <span class="role-pill" id="sidebarRolePill">Patient</span>
          </div>
        </div>

        <nav class="sidebar-nav" id="sidebarNav" aria-label="Portal Subtabs">
          <!-- Dynamically populated based on active role -->
        </nav>

        <div class="sidebar-footer">
          <div class="support-card">
            <div class="support-icon">🛡️</div>
            <div class="support-text">
              <span class="support-title">Hospital Helpdesk</span>
              <span class="support-phone">support@healthcareplus.com</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- Dynamic Views Container -->
      <main class="app-content" id="mainContent">
        <!-- Views are rendered here based on active subtab -->
      </main>

    </div>
  </div>

  <!-- ==================== INTERACTIVE MODALS ==================== -->

  <!-- Modal: Book Appointment (Patient) -->
  <div class="modal-backdrop" id="modalBookAppointment">
    <div class="modal-card">
      <div class="modal-header">
        <div class="modal-title-group">
          <span class="modal-icon">📅</span>
          <h3>Book Doctor Appointment</h3>
        </div>
        <button class="modal-close-btn" data-close-modal="modalBookAppointment">✕</button>
      </div>
      <form id="bookAppointmentForm" class="modal-form">
        <div class="form-row-2">
          <div class="form-group">
            <label for="bookDeptSelect">Department <span class="required">*</span></label>
            <select id="bookDeptSelect" required>
              <option value="Cardiology">Cardiology & Heart Health</option>
              <option value="Neurology">Neurology & Brain Sciences</option>
              <option value="Pediatrics">Pediatrics & Child Care</option>
              <option value="Orthopedics">Orthopedics & Joint Care</option>
              <option value="General Medicine" selected>General Internal Medicine</option>
              <option value="Dermatology">Dermatology & Skin Care</option>
            </select>
          </div>
          <div class="form-group">
            <label for="bookDoctorSelect">Doctor / Specialist <span class="required">*</span></label>
            <select id="bookDoctorSelect" required>
              <option value="Dr. Sarah Jenkins (Cardiology)">Dr. Sarah Jenkins, MD (Cardiology)</option>
              <option value="Dr. Robert Chen (Neurology)">Dr. Robert Chen, MD (Neurology)</option>
              <option value="Dr. Emily Patel (Pediatrics)">Dr. Emily Patel, MD (Pediatrics)</option>
              <option value="Dr. Michael Reynolds (Orthopedics)">Dr. Michael Reynolds, MD (Orthopedics)</option>
              <option value="Dr. Lisa Wong (General Medicine)">Dr. Lisa Wong, MD (General Medicine)</option>
            </select>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="bookDateInput">Appointment Date <span class="required">*</span></label>
            <input type="date" id="bookDateInput" required>
          </div>
          <div class="form-group">
            <label for="bookTimeSelect">Preferred Time Slot <span class="required">*</span></label>
            <select id="bookTimeSelect" required>
              <option value="09:00 AM">09:00 AM - Morning Slot</option>
              <option value="10:30 AM">10:30 AM - Morning Slot</option>
              <option value="01:30 PM">01:30 PM - Afternoon Slot</option>
              <option value="03:00 PM" selected>03:00 PM - Afternoon Slot</option>
              <option value="05:00 PM">05:00 PM - Evening Slot</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label for="bookTypeSelect">Consultation Mode <span class="required">*</span></label>
          <select id="bookTypeSelect" required>
            <option value="In-Person Consultation">In-Person Consultation (Hospital Clinic)</option>
            <option value="Clinical Review Consultation">Clinical Review Consultation (Outpatient Diagnostic)</option>
          </select>
        </div>

        <div class="form-group">
          <label for="bookReasonInput">Reason for Visit / Symptoms</label>
          <textarea id="bookReasonInput" rows="3" placeholder="Briefly describe your symptoms or visit reason..."></textarea>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="modalBookAppointment">Cancel</button>
          <button type="submit" class="btn-primary">Confirm & Reserve Slot</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: View Medical Lab Report (Patient & Doctor) -->
  <div class="modal-backdrop" id="modalViewLabReport">
    <div class="modal-card modal-lg">
      <div class="modal-header">
        <div class="modal-title-group">
          <span class="modal-icon">🔬</span>
          <h3 id="reportModalTitle">Diagnostic Pathology Report</h3>
        </div>
        <button class="modal-close-btn" data-close-modal="modalViewLabReport">✕</button>
      </div>
      <div class="report-document" id="reportModalContent">
        <!-- Injected dynamically -->
      </div>
      <div class="modal-footer">
        <button type="button" class="btn-secondary" id="printReportBtn">🖨️ Print Report</button>
        <button type="button" class="btn-primary" id="downloadReportPdfBtn">📥 Download Official PDF</button>
      </div>
    </div>
  </div>

  <!-- Modal: Request Prescription Refill (Patient) -->
  <div class="modal-backdrop" id="modalRequestRefill">
    <div class="modal-card">
      <div class="modal-header">
        <div class="modal-title-group">
          <span class="modal-icon">💊</span>
          <h3>Request Medication Refill</h3>
        </div>
        <button class="modal-close-btn" data-close-modal="modalRequestRefill">✕</button>
      </div>
      <form id="requestRefillForm" class="modal-form">
        <div class="form-group">
          <label for="refillMedSelect">Prescription Medication <span class="required">*</span></label>
          <select id="refillMedSelect" required>
            <option value="Atorvastatin (Lipitor) 20mg">Atorvastatin 20mg - Once daily at night</option>
            <option value="Lisinopril 10mg">Lisinopril 10mg - Once daily in the morning</option>
            <option value="Metformin HCl 500mg">Metformin HCl 500mg - Twice daily with meals</option>
          </select>
        </div>
        <div class="form-group">
          <label for="refillPharmacySelect">Pickup / Delivery Pharmacy <span class="required">*</span></label>
          <select id="refillPharmacySelect" required>
            <option value="HealthCare Plus Central In-Hospital Pharmacy">HealthCare Plus In-Hospital Pharmacy (Ground Floor)</option>
            <option value="HealthCare Plus Home Courier Express">Home Delivery via Hospital Express Courier ($0 Copay)</option>
            <option value="CVS Pharmacy - Medical Center Plaza">CVS Pharmacy (Medical Center Plaza)</option>
          </select>
        </div>
        <div class="form-group">
          <label for="refillNotes">Notes for Prescribing Doctor (Optional)</label>
          <textarea id="refillNotes" rows="2" placeholder="Any changes in symptoms or request for 90-day supply..."></textarea>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="modalRequestRefill">Cancel</button>
          <button type="submit" class="btn-primary">Submit Refill Request</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: Pay Bill (Patient) -->
  <div class="modal-backdrop" id="modalPayBill">
    <div class="modal-card">
      <div class="modal-header">
        <div class="modal-title-group">
          <span class="modal-icon">💳</span>
          <h3>Secure Healthcare Payment</h3>
        </div>
        <button class="modal-close-btn" data-close-modal="modalPayBill">✕</button>
      </div>
      <form id="payBillForm" class="modal-form">
        <div class="invoice-summary-box" id="payBillInvoiceBox">
          <div class="inv-row">
            <span>Invoice #:</span>
            <strong id="payInvoiceId">INV-2026-8941</strong>
          </div>
          <div class="inv-row">
            <span>Service Description:</span>
            <strong id="payInvoiceDesc">Cardiology Specialist Consultation & ECG</strong>
          </div>
          <div class="inv-row total">
            <span>Amount Due (After Insurance):</span>
            <strong class="amount-val" id="payInvoiceAmount">$45.00</strong>
          </div>
        </div>

        <div class="form-group">
          <label>Payment Method</label>
          <div class="payment-method-selector">
            <label class="pay-radio">
              <input type="radio" name="payMethod" value="card" checked>
              <span>💳 Credit / Debit Card</span>
            </label>
            <label class="pay-radio">
              <input type="radio" name="payMethod" value="hsa">
              <span>🏥 HSA / FSA Card</span>
            </label>
            <label class="pay-radio">
              <input type="radio" name="payMethod" value="insurance">
              <span>🛡️ Direct Insurance Claim</span>
            </label>
          </div>
        </div>

        <div class="form-group">
          <label for="cardNumber">Card Number</label>
          <input type="text" id="cardNumber" placeholder="•••• •••• •••• 4242" value="•••• •••• •••• 4242">
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="cardExpiry">Expiration</label>
            <input type="text" id="cardExpiry" placeholder="MM/YY" value="08/28">
          </div>
          <div class="form-group">
            <label for="cardCvc">CVC</label>
            <input type="text" id="cardCvc" placeholder="•••" value="882">
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="modalPayBill">Cancel</button>
          <button type="submit" class="btn-primary">Process Payment ($45.00)</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: Doctor SOAP Notes Consultation Workspace (Doctor) -->
  <div class="modal-backdrop" id="modalSoapConsultation">
    <div class="modal-card modal-xl">
      <div class="modal-header">
        <div class="modal-title-group">
          <span class="modal-icon">📋</span>
          <h3>Clinical Encounter & SOAP Notes Workspace</h3>
        </div>
        <button class="modal-close-btn" data-close-modal="modalSoapConsultation">✕</button>
      </div>
      <form id="soapConsultationForm" class="modal-form">
        <div class="patient-consult-banner">
          <div class="banner-avatar">👤</div>
          <div class="banner-info">
            <h4 id="soapPatientName">Alex Morgan (Male, 34 yrs)</h4>
            <p>ID: #HC-88291 • Blood: O+ • Allergy: Penicillin • Chief Complaint: Routine Cardiology Review & Blood Pressure</p>
          </div>
          <div class="banner-vitals">
            <span class="vital-pill">BP: 120/80</span>
            <span class="vital-pill">HR: 72 bpm</span>
            <span class="vital-pill">SpO2: 99%</span>
          </div>
        </div>

        <div class="soap-grid">
          <div class="form-group">
            <label for="soapSubjective"><strong>S</strong> - Subjective (Patient Complaints & Symptoms)</label>
            <textarea id="soapSubjective" rows="3">Patient reports feeling well overall. No chest pain, palpitations, or shortness of breath on exertion. Adhering to daily medication regimen.</textarea>
          </div>

          <div class="form-group">
            <label for="soapObjective"><strong>O</strong> - Objective (Physical Exam & Diagnostic Findings)</label>
            <textarea id="soapObjective" rows="3">Heart: Regular rate and rhythm, S1/S2 normal, no murmurs or gallops. Lungs: Clear to auscultation bilaterally. Extremities: No peripheral edema.</textarea>
          </div>

          <div class="form-group">
            <label for="soapAssessment"><strong>A</strong> - Assessment (Clinical Diagnoses)</label>
            <textarea id="soapAssessment" rows="3">1. Primary Hypertension - Well-controlled on Lisinopril 10mg.
2. Hyperlipidemia - Stable on Atorvastatin 20mg.</textarea>
          </div>

          <div class="form-group">
            <label for="soapPlan"><strong>P</strong> - Plan (Treatment, Prescriptions & Follow-up)</label>
            <textarea id="soapPlan" rows="3">Continue current medication dosages. Ordered Annual Comprehensive Metabolic Panel & Lipid Panel for next week. Follow-up in clinic in 6 months.</textarea>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="modalSoapConsultation">Close</button>
          <button type="submit" class="btn-primary">💾 Save SOAP Record & Sign Off Encounter</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: Add New Staff / Doctor (Admin) -->
  <div class="modal-backdrop" id="modalAddStaff">
    <div class="modal-card">
      <div class="modal-header">
        <div class="modal-title-group">
          <span class="modal-icon">👥</span>
          <h3>Register New Hospital Staff / Doctor</h3>
        </div>
        <button class="modal-close-btn" data-close-modal="modalAddStaff">✕</button>
      </div>
      <form id="addStaffForm" class="modal-form">
        <div class="form-row-2">
          <div class="form-group">
            <label for="staffFullName">Full Name <span class="required">*</span></label>
            <input type="text" id="staffFullName" placeholder="Dr. Jane Foster, MD" required>
          </div>
          <div class="form-group">
            <label for="staffRoleSelect">Role / Designation <span class="required">*</span></label>
            <select id="staffRoleSelect" required>
              <option value="Doctor">Physician / Doctor</option>
              <option value="Nurse">Registered Nurse (RN)</option>
              <option value="Surgeon">Surgeon Specialist</option>
              <option value="Department Head">Department Head</option>
              <option value="Admin Staff">Hospital Administrator</option>
            </select>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="staffDepartment">Department <span class="required">*</span></label>
            <select id="staffDepartment" required>
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Emergency Medicine">Emergency & Trauma</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Surgery">General Surgery</option>
              <option value="Intensive Care Unit (ICU)">ICU</option>
            </select>
          </div>
          <div class="form-group">
            <label for="staffLicense">Medical License #</label>
            <input type="text" id="staffLicense" placeholder="MED-99412" value="MED-89104">
          </div>
        </div>

        <div class="form-group">
          <label for="staffEmail">Hospital Email <span class="required">*</span></label>
          <input type="email" id="staffEmail" placeholder="j.foster@healthcareplus.com" required>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="modalAddStaff">Cancel</button>
          <button type="submit" class="btn-primary">Add Staff Member</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: Emergency Broadcast Announcement (Admin) -->
  <div class="modal-backdrop" id="modalEmergencyBroadcast">
    <div class="modal-card">
      <div class="modal-header">
        <div class="modal-title-group">
          <span class="modal-icon">🚨</span>
          <h3>Hospital Emergency Broadcast System</h3>
        </div>
        <button class="modal-close-btn" data-close-modal="modalEmergencyBroadcast">✕</button>
      </div>
      <form id="emergencyBroadcastForm" class="modal-form">
        <div class="form-group">
          <label for="broadcastLevel">Alert Urgency Level <span class="required">*</span></label>
          <select id="broadcastLevel" required>
            <option value="info">ℹ️ General Advisory (Blue)</option>
            <option value="warning" selected>⚠️ High Priority Hospital Warning (Amber)</option>
            <option value="critical">🚨 Critical Code Red Emergency (Crimson)</option>
          </select>
        </div>

        <div class="form-group">
          <label for="broadcastMessage">Broadcast Alert Message <span class="required">*</span></label>
          <textarea id="broadcastMessage" rows="3" required placeholder="Type the broadcast announcement to push to all staff and patient portals..."></textarea>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="modalEmergencyBroadcast">Cancel</button>
          <button type="submit" class="btn-danger">📢 Broadcast Alert to All Portals</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: Log / Update Clinical Vitals (Patient & Doctor) -->
  <div class="modal-backdrop" id="modalLogVitals">
    <div class="modal-card">
      <div class="modal-header">
        <div class="modal-title-group">
          <span class="modal-icon">❤️</span>
          <div>
            <h3>Log Clinical Vitals</h3>
            <p>Enter your latest health telemetry readings</p>
          </div>
        </div>
        <button class="modal-close-btn" data-close-modal="modalLogVitals">✕</button>
      </div>

      <form id="logVitalsForm" class="modal-form">
        <div class="form-row-2">
          <div class="form-group">
            <label for="vitalBpSystolic">Blood Pressure (Systolic / Diastolic) <span class="required">*</span></label>
            <div style="display:flex;gap:8px;align-items:center;">
              <input type="number" id="vitalBpSystolic" placeholder="120" min="70" max="250" required style="width:50%;">
              <span>/</span>
              <input type="number" id="vitalBpDiastolic" placeholder="80" min="40" max="150" required style="width:50%;">
              <span style="font-size:12px;color:var(--text-muted);">mmHg</span>
            </div>
          </div>
          <div class="form-group">
            <label for="vitalHeartRate">Heart Rate (Pulse) <span class="required">*</span></label>
            <div class="input-wrapper">
              <span class="input-icon">💓</span>
              <input type="number" id="vitalHeartRate" placeholder="72" min="40" max="220" required>
              <span style="position:absolute;right:12px;top:10px;font-size:12px;color:var(--text-muted);">bpm</span>
            </div>
          </div>
        </div>

        <div class="form-row-2">
          <div class="form-group">
            <label for="vitalGlucose">Fasting Blood Glucose <span class="required">*</span></label>
            <div class="input-wrapper">
              <span class="input-icon">🩸</span>
              <input type="number" id="vitalGlucose" placeholder="94" min="40" max="500" required>
              <span style="position:absolute;right:12px;top:10px;font-size:12px;color:var(--text-muted);">mg/dL</span>
            </div>
          </div>
          <div class="form-group">
            <label for="vitalOxygen">Blood Oxygen (SpO2) <span class="required">*</span></label>
            <div class="input-wrapper">
              <span class="input-icon">🫁</span>
              <input type="number" id="vitalOxygen" placeholder="98" min="70" max="100" required>
              <span style="position:absolute;right:12px;top:10px;font-size:12px;color:var(--text-muted);">%</span>
            </div>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn-secondary" data-close-modal="modalLogVitals">Cancel</button>
          <button type="submit" class="btn-primary">💾 Save & Sync Vitals</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal: Telehealth HD Video Room -->
  <div class="modal-backdrop" id="modalTelehealthRoom">
    <div class="modal-card modal-lg">
      <div class="modal-header">
        <div class="modal-title-group">
          <span class="modal-icon">📹</span>
          <div>
            <h3>Encrypted Telehealth Consultation Room</h3>
            <p>Live with Dr. Sarah Jenkins, MD • Cardiology Suite 304</p>
          </div>
        </div>
        <button class="modal-close-btn" data-close-modal="modalTelehealthRoom">✕</button>
      </div>

      <div class="telehealth-call-body" style="padding:16px 24px;text-align:center;">
        <div style="background:#0f172a;border-radius:12px;padding:36px 20px;color:white;position:relative;overflow:hidden;margin-bottom:16px;">
          <div style="width:84px;height:84px;border-radius:50%;background:#0284c7;display:flex;align-items:center;justify-content:center;font-size:40px;margin:0 auto 14px;border:3px solid #38bdf8;box-shadow:0 0 20px rgba(56,189,248,0.5);">
            🩺
          </div>
          <h4 style="font-size:18px;margin-bottom:4px;color:#f8fafc;">Dr. Sarah Jenkins, MD</h4>
          <p style="color:#94a3b8;font-size:13px;margin-bottom:12px;">Cardiologist • Attending Physician</p>
          <div style="display:inline-flex;align-items:center;gap:8px;background:rgba(16,185,129,0.2);color:#34d399;padding:4px 12px;border-radius:9999px;font-size:12px;font-weight:700;">
            <span style="width:8px;height:8px;background:#10b981;border-radius:50%;display:inline-block;animation:pulseDot 1.5s infinite;"></span>
            HD Encrypted Stream Active (04:12)
          </div>
        </div>

        <div style="display:flex;justify-content:center;gap:12px;margin-top:12px;">
          <button type="button" class="btn-secondary" id="telehealthMuteBtn" style="padding:10px 18px;">🎤 Mute Mic</button>
          <button type="button" class="btn-secondary" id="telehealthCamBtn" style="padding:10px 18px;">📹 Toggle Camera</button>
          <button type="button" class="btn-danger" data-close-modal="modalTelehealthRoom" style="padding:10px 22px;">📞 End Consultation</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Global Toast Notification Container -->
  <div class="toast-container" id="toastContainer" aria-live="polite"></div>

  <!-- Floating Switch Pill: One-click Switch to HTML Mode -->
  <div class="floating-mode-switch" style="position:fixed; bottom:22px; right:22px; z-index:9999; background:var(--bg-surface, #ffffff); padding:8px 16px; border-radius:9999px; box-shadow:0 8px 30px rgba(0,0,0,0.18); border:1.5px solid #10b981; display:flex; align-items:center; gap:12px; font-family:'Plus Jakarta Sans',sans-serif; font-size:13px; font-weight:700;">
    <span style="color:#059669; display:inline-flex; align-items:center; gap:6px;">☕ Java JSP Active (<%= displayName %> • <%= userRole.toUpperCase() %>)</span>
    <a href="http://localhost/Java%20Wp/dashboard.html?role=<%= activeWorkspaceRole %>" style="background:#10b981; color:white; text-decoration:none; padding:6px 14px; border-radius:9999px; font-size:12px; font-weight:800; box-shadow:0 2px 8px rgba(16,185,129,0.4); transition:all 0.2s ease;">Switch to HTML 🌐</a>
  </div>

  <script>
    window.JAVA_EE_SESSION = {
      username: "<%= currentUser.getUsername() %>",
      fullName: "<%= displayName %>",
      role: "<%= userRole %>",
      activeWorkspaceRole: "<%= activeWorkspaceRole %>",
      sessionId: "<%= sessionId %>"
    };
  </script>
  <script src="${pageContext.request.contextPath}/dashboard-script.js?v=15.0"></script>
</body>
</html>
