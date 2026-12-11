<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%
    String error = (String) request.getAttribute("errorMessage");
%>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="HealthCare Plus - Secure Patient & Clinical Registration">
  <meta name="theme-color" content="#0284c7">
  <title>HealthCare Plus - Create Account</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
  <meta http-equiv="Pragma" content="no-cache">
  <meta http-equiv="Expires" content="0">
  <link rel="stylesheet" href="styles.css?v=5.0">
</head>
<body>
  <!-- Background Orbs -->
  <div class="bg-orb orb-one" aria-hidden="true"></div>
  <div class="bg-orb orb-two" aria-hidden="true"></div>
  <div class="bg-orb orb-three" aria-hidden="true"></div>

  <main>
    <div class="page-shell">
      <div class="auth-layout">

        <!-- ===== LEFT VISUAL PANEL ===== -->
        <section class="visual-panel" aria-label="HealthCare Plus registration information">
          <div class="visual-panel-top">
            <a href="index.jsp" class="brand-pill">
              <span class="brand-icon">🏥</span>
              HealthCare Plus
            </a>
            <a href="index.jsp" class="back-home-link">← Home</a>
            <a href="http://localhost/Java%20Wp/signup.html" class="back-home-link" style="margin-left:auto; background:rgba(16,185,129,0.15); color:#059669; padding:6px 12px; border-radius:8px; border:1px solid rgba(16,185,129,0.4); font-weight:700;">🌐 Switch to HTML Signup</a>
          </div>

          <div class="hero-copy">
            <p class="eyebrow">🏥 Digital Health Registration</p>
            <h1>Create Your<br>Portal Account</h1>
            <p>Join over 500,000 patients and healthcare specialists managing reservations, digital medical records, and expert clinical care in one place.</p>
          </div>

          <!-- Medical Art Card -->
          <div class="hero-image-wrap">
            <div class="medical-art-card">
              <div class="medical-art-badge">
                <span class="pulse-dot"></span>
                HIPAA Certified · Instant Registration
              </div>
              <svg class="hospital-svg" viewBox="0 0 320 140" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <!-- Hospital building -->
                <rect x="90" y="30" width="140" height="100" rx="4" fill="#1e3a5f" stroke="#38bdf8" stroke-width="1.5"/>
                <!-- Cross symbol -->
                <rect x="147" y="8" width="26" height="46" rx="4" fill="#0284c7"/>
                <rect x="134" y="21" width="52" height="20" rx="4" fill="#0284c7"/>
                <!-- Windows row 1 -->
                <rect x="108" y="50" width="22" height="18" rx="3" fill="#0ea5e9" opacity="0.8"/>
                <rect x="149" y="50" width="22" height="18" rx="3" fill="#38bdf8" opacity="0.6"/>
                <rect x="190" y="50" width="22" height="18" rx="3" fill="#0ea5e9" opacity="0.8"/>
                <!-- Windows row 2 -->
                <rect x="108" y="78" width="22" height="18" rx="3" fill="#38bdf8" opacity="0.5"/>
                <rect x="149" y="78" width="22" height="18" rx="3" fill="#0ea5e9" opacity="0.7"/>
                <rect x="190" y="78" width="22" height="18" rx="3" fill="#38bdf8" opacity="0.5"/>
                <!-- Door -->
                <rect x="148" y="106" width="24" height="24" rx="3" fill="#082f49"/>
                <!-- Ground -->
                <rect x="60" y="130" width="200" height="4" rx="2" fill="#1e3a5f"/>
                <!-- ECG Line -->
                <polyline class="ecg-line" points="10,115 40,115 55,80 70,140 82,95 95,115 310,115" stroke="#10b981" stroke-width="2" fill="none"/>
              </svg>
            </div>
          </div>

          <!-- Stats -->
          <div class="stats-grid">
            <article>
              <strong>500K+</strong>
              <span>Patients Served</span>
            </article>
            <article>
              <strong>150+</strong>
              <span>Expert Doctors</span>
            </article>
            <article>
              <strong>98%</strong>
              <span>Satisfaction</span>
            </article>
          </div>
        </section>

        <!-- ===== RIGHT FORM PANEL ===== -->
        <section class="form-panel" aria-label="Registration form">
          <div class="panel-header">
            <div class="badge-row">
              <span class="welcome-tag">New Registration</span>
              <span class="role-indicator-tag" id="roleIndicatorTag">👤 Patient</span>
            </div>
            <h2>Create Your Account</h2>
            <p class="panel-subtitle">Register to manage reservations and health records</p>
          </div>

          <!-- Role Selector Tabs -->
          <div class="role-selector-container">
            <div class="role-tabs" role="tablist" aria-label="Select registration role">
              <button type="button" class="role-tab active" data-role="patient" role="tab" aria-selected="true" id="tabPatient">
                <span class="tab-icon">👤</span>
                <span class="tab-label">Patient</span>
              </button>
              <button type="button" class="role-tab" data-role="doctor" role="tab" aria-selected="false" id="tabDoctor">
                <span class="tab-icon">🩺</span>
                <span class="tab-label">Doctor</span>
              </button>
              <button type="button" class="role-tab" data-role="admin" role="tab" aria-selected="false" id="tabAdmin">
                <span class="tab-icon">🛡️</span>
                <span class="tab-label">Admin</span>
              </button>
            </div>
          </div>

          
          <% if (error != null) { %>
            <div style="background:#fee2e2; border:1.5px solid #f87171; color:#991b1b; padding:12px 16px; border-radius:10px; font-size:13px; font-weight:600; margin-bottom:16px;">
              ⚠️ <%= error %>
            </div>
          <% } %>
          <form id="signupForm" action="${pageContext.request.contextPath}/register" method="POST" novalidate>
            <input type="hidden" id="selectedRole" name="selectedRole" value="patient">
            <input type="hidden" id="roleParam" name="role" value="patient">

            <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 0;">
              <div class="form-group">
                <label for="username">Username <span class="required">*</span></label>
                <div class="input-wrapper">
                  <span class="input-icon">👤</span>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    placeholder="e.g. sam"
                    required
                    autocomplete="username"
                    aria-describedby="usernameError"
                  >
                </div>
                <div class="error" id="usernameError" aria-live="assertive" role="alert"></div>
              </div>

              <div class="form-group">
                <label for="fullName">Full Name</label>
                <div class="input-wrapper">
                  <span class="input-icon">🪪</span>
                  <input
                    type="text"
                    id="fullName"
                    name="full_name"
                    placeholder="e.g. Sam Wilson"
                    autocomplete="name"
                    pattern="^[a-zA-Z\s\.\'\\,\-]{2,50}$"
                    title="Full Name can only contain letters, spaces, hyphens, periods, commas, and apostrophes."
                    aria-describedby="fullNameError"
                  >
                </div>
                <div class="error" id="fullNameError" aria-live="assertive" role="alert"></div>
              </div>
            </div>

            <div class="form-group">
              <label for="email">Email Address <span class="required">*</span></label>
              <div class="input-wrapper">
                <span class="input-icon">✉️</span>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="sam@example.com"
                  required
                  autocomplete="email"
                  aria-describedby="emailError"
                >
              </div>
              <div class="error" id="emailError" aria-live="assertive" role="alert"></div>
            </div>

            <div class="form-row" style="display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 12px; margin-bottom: 0;">
              <div class="form-group">
                <label for="password">Password <span class="required">*</span></label>
                <div class="input-wrapper">
                  <span class="input-icon">🔒</span>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    placeholder="At least 4 chars"
                    required
                    autocomplete="new-password"
                    aria-describedby="passwordError"
                  >
                  <button type="button" class="toggle-password-btn" id="togglePasswordBtn" title="Show/hide password">👁️</button>
                </div>
                <div class="error" id="passwordError" aria-live="assertive" role="alert"></div>
              </div>

              <div class="form-group">
                <label for="date_of_birth">Date of Birth <span class="required">*</span></label>
                <div class="input-wrapper">
                  <span class="input-icon">📅</span>
                  <input
                    type="date"
                    id="date_of_birth"
                    name="date_of_birth"
                    value="2000-01-01"
                    min="1900-01-01"
                    max="2026-12-31"
                    required
                    aria-describedby="date_of_birthError"
                  >
                </div>
                <div class="error" id="date_of_birthError" aria-live="assertive" role="alert"></div>
              </div>
            </div>

            <div class="form-row">
              <label class="checkbox-container">
                <input type="checkbox" id="termsAgree" checked required>
                <span class="checkmark"></span>
                I agree to HIPAA Privacy & Hospital Terms
              </label>
            </div>

            <button type="submit" class="btn btn-login" id="signupSubmitBtn">
              <span class="btn-text">Create Account & Join</span>
              <span class="btn-arrow">→</span>
            </button>
          </form>

          <div id="message" role="status" aria-live="polite" aria-atomic="true"></div>

          <div class="form-footer">
            <p class="signup-prompt">
              Already have an account? <a href="login.jsp" id="signInLink">Sign In here</a>
            </p>
            <div class="security-badge">
              <span>🔒 256-Bit HIPAA Compliant Encryption</span>
            </div>
          </div>
        </section>

      </div>
    </div>
  </main>

  <script src="script.js?v=5.0"></script>
</body>
</html>