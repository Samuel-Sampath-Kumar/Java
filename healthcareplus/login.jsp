<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%
    String error = (String) request.getAttribute("errorMessage");
    String success = (String) request.getAttribute("successMessage");
    String logout = request.getParameter("logout");
%>
<!doctype html>
<html lang="en">

<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="HealthCare Plus - Secure Hospital Portal Login">
  <meta name="theme-color" content="#0284c7">
  <title>HealthCare Plus - Sign In</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
    rel="stylesheet">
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
        <section class="visual-panel" aria-label="HealthCare Plus information">
          <div class="visual-panel-top">
            <a href="index.jsp" class="brand-pill">
              <span class="brand-icon">🏥</span>
              HealthCare Plus
            </a>
            <a href="index.jsp" class="back-home-link">← Home</a>
            <a href="http://localhost/Java%20Wp/login.html" class="back-home-link" style="margin-left:auto; background:rgba(16,185,129,0.15); color:#059669; padding:6px 12px; border-radius:8px; border:1px solid rgba(16,185,129,0.4); font-weight:700;">🌐 Switch to HTML Login</a>
          </div>

          <div class="hero-copy">
            <p class="eyebrow">🏥 Trusted Hospital Platform</p>
            <h1>Clinical Portal<br>Sign In</h1>
            <p>Access your personalised medical dashboard, book appointments, view records, and manage your care — all
              in one secure place.</p>
          </div>

          <!-- Medical Art Card -->
          <div class="hero-image-wrap">
            <div class="medical-art-card">
              <div class="medical-art-badge">
                <span class="pulse-dot"></span>
                HIPAA Certified · Live System
              </div>
              <svg class="hospital-svg" viewBox="0 0 320 140" fill="none" xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true">
                <!-- Hospital building -->
                <rect x="90" y="30" width="140" height="100" rx="4" fill="#1e3a5f" stroke="#38bdf8"
                  stroke-width="1.5" />
                <!-- Cross symbol -->
                <rect x="147" y="8" width="26" height="46" rx="4" fill="#0284c7" />
                <rect x="134" y="21" width="52" height="20" rx="4" fill="#0284c7" />
                <!-- Windows row 1 -->
                <rect x="108" y="50" width="22" height="18" rx="3" fill="#0ea5e9" opacity="0.8" />
                <rect x="149" y="50" width="22" height="18" rx="3" fill="#38bdf8" opacity="0.6" />
                <rect x="190" y="50" width="22" height="18" rx="3" fill="#0ea5e9" opacity="0.8" />
                <!-- Windows row 2 -->
                <rect x="108" y="78" width="22" height="18" rx="3" fill="#38bdf8" opacity="0.5" />
                <rect x="149" y="78" width="22" height="18" rx="3" fill="#0ea5e9" opacity="0.7" />
                <rect x="190" y="78" width="22" height="18" rx="3" fill="#38bdf8" opacity="0.5" />
                <!-- Door -->
                <rect x="148" y="106" width="24" height="24" rx="3" fill="#082f49" />
                <!-- Ground -->
                <rect x="60" y="130" width="200" height="4" rx="2" fill="#1e3a5f" />
                <!-- ECG Line -->
                <polyline class="ecg-line" points="10,115 40,115 55,80 70,140 82,95 95,115 310,115" stroke="#10b981"
                  stroke-width="2" fill="none" />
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
        <section class="form-panel" aria-label="Login form">
          <div class="panel-header">
            <div class="badge-row">
              <span class="welcome-tag">Welcome back</span>
              <span class="role-indicator-tag" id="roleIndicatorTag">👤 Patient</span>
            </div>
            <h2>Sign In to Your Portal</h2>
            <p class="panel-subtitle">Enter your credentials to access HealthCare Plus</p>
          </div>

          <!-- Role Selector Tabs -->
          <div class="role-selector-container">
            <div class="role-tabs" role="tablist" aria-label="Select portal role">
              <button type="button" class="role-tab active" data-role="patient" role="tab" aria-selected="true"
                id="tabPatient">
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
          <% if (success != null) { %>
            <div style="background:#ecfdf5; border:1.5px solid #6ee7b7; color:#065f46; padding:12px 16px; border-radius:10px; font-size:13px; font-weight:600; margin-bottom:16px;">
              ✓ <%= success %>
            </div>
          <% } %>
          <% if ("true".equals(logout)) { %>
            <div style="background:#ecfdf5; border:1.5px solid #6ee7b7; color:#065f46; padding:12px 16px; border-radius:10px; font-size:13px; font-weight:600; margin-bottom:16px;">
              ✓ You have been successfully logged out of your session.
            </div>
          <% } %>


          <form id="loginForm" action="${pageContext.request.contextPath}/login" method="POST" novalidate>
            <input type="hidden" id="selectedRole" name="selectedRole" value="patient">
            <input type="hidden" id="roleParam" name="role" value="patient">

            <div class="form-group">
              <label for="identifier">Username, Email or Hospital ID <span class="required">*</span></label>
              <div class="input-wrapper">
                <span class="input-icon">✉️</span>
                <input type="text" id="identifier" name="identifier" placeholder="Enter username (e.g. sam) or email"
                  required autocomplete="username" aria-describedby="identifierError">
              </div>
              <div class="error" id="identifierError" aria-live="assertive" role="alert"></div>
            </div>

            <div class="form-group">
              <div class="label-row">
                <label for="password">Password <span class="required">*</span></label>
                <a href="#forgot" class="forgot-inline" id="forgotPasswordLink">Forgot?</a>
              </div>
              <div class="input-wrapper">
                <span class="input-icon">🔒</span>
                <input type="password" id="password" name="password" placeholder="Enter your password" required
                  autocomplete="current-password" aria-describedby="passwordError">
                <button type="button" class="toggle-password-btn" id="togglePasswordBtn"
                  title="Show/hide password">👁️</button>
              </div>
              <div class="error" id="passwordError" aria-live="assertive" role="alert"></div>
            </div>

            <div class="form-row">
              <label class="checkbox-container">
                <input type="checkbox" id="rememberMe" checked>
                <span class="checkmark"></span>
                Keep me signed in
              </label>
            </div>

            <button type="submit" class="btn btn-login" id="loginSubmitBtn">
              <span class="btn-text">Sign In to Dashboard</span>
              <span class="btn-arrow">→</span>
            </button>
          </form>

          <div id="message" role="status" aria-live="polite" aria-atomic="true"></div>

          <div class="form-footer">
            <p class="signup-prompt">
              New to HealthCare Plus? <a href="signup.jsp" id="createAccountLink">Create Account</a>
            </p>
            <div class="security-badge">
              <span>🔒 256-Bit HIPAA Compliant Encryption</span>
            </div>
          </div>
        </section>

      </div>
    </div>
  </main>

  <script>
    function fillTestCreds(u, p, r) {
      const idInput = document.getElementById('identifier');
      const pwInput = document.getElementById('password');
      if (idInput) idInput.value = u;
      if (pwInput) pwInput.value = p;
      const tab = document.querySelector('.role-tab[data-role="' + r + '"]');
      if (tab) tab.click();
    }
  </script>
  <script src="script.js?v=6.0"></script>
</body>

</html>