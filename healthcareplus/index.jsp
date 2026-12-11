<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="description" content="HealthCare Plus - Premium Hospital Reservation and Clinical Management System">
  <meta name="theme-color" content="#0284c7">
  <title>HealthCare Plus - Hospital Reservation System</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate">
  <meta http-equiv="Pragma" content="no-cache">
  <meta http-equiv="Expires" content="0">
  <link rel="stylesheet" href="landing-styles.css?v=5.0">
</head>
<body>
  <!-- Navigation -->
  <nav class="navbar">
    <div class="nav-container">
      <a href="index.jsp" class="nav-logo">
        <span class="logo-icon">🏥</span>
        HealthCare Plus
      </a>
      <div class="nav-links">
        <a href="#about" class="nav-link">About</a>
        <a href="#services" class="nav-link">Services</a>
        <a href="#contact" class="nav-link">Contact</a>
        <a href="http://localhost/Java%20Wp/landing.html" class="btn-nav" style="background:linear-gradient(135deg, rgba(16,185,129,0.15), rgba(5,150,105,0.22)); color:#059669; border:1px solid rgba(16,185,129,0.4); border-radius:9999px; padding:6px 14px; text-decoration:none; font-weight:700;">🌐 Switch to HTML Portal</a>
        <a href="login.jsp" class="btn-nav">Sign In</a>
      </div>
    </div>
  </nav>

  <main>
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero-content">
        <div class="hero-tag">🏥 Connected Hospital Healthcare Platform</div>
        <h1 class="hero-title">Welcome to HealthCare Plus</h1>
        <p class="hero-subtitle">Your trusted partner in health and wellness</p>
        <p class="hero-description">Seamlessly book appointments, manage electronic health records, coordinate patient care, and receive expert medical attention all in one secure place.</p>
        
        <div class="hero-cta">
          <a href="login.jsp" class="btn btn-primary">Sign In to Portal</a>
          <a href="signup.jsp" class="btn btn-secondary">Create Account</a>
        </div>

        <div class="hero-trust">
          <span class="trust-badge">✓ HIPAA Compliant</span>
          <span class="trust-badge">✓ 24/7 Care Access</span>
          <span class="trust-badge">✓ Multi-Role System</span>
        </div>
      </div>

      <div class="hero-visual">
        <div class="hospital-illustration">
          <div class="building">
            <div class="roof-cross">➕</div>
            <div class="floor floor-1">
              <div class="window"></div>
              <div class="window"></div>
              <div class="window"></div>
            </div>
            <div class="floor floor-2">
              <div class="window"></div>
              <div class="window"></div>
              <div class="window"></div>
            </div>
            <div class="floor floor-3">
              <div class="window"></div>
              <div class="window"></div>
              <div class="window"></div>
            </div>
            <div class="entrance">
              <div class="door"></div>
            </div>
          </div>
          <div class="medical-icons">
            <div class="icon-float icon-1">💊</div>
            <div class="icon-float icon-2">🩺</div>
            <div class="icon-float icon-3">❤️</div>
          </div>
        </div>
      </div>
    </section>

    <!-- About Section -->
    <section id="about" class="about">
      <div class="container">
        <h2 class="section-title">About HealthCare Plus</h2>
        <div class="about-grid">
          <div class="about-card fade-in">
            <div class="card-icon">🏥</div>
            <h3>State-of-the-Art Facilities</h3>
            <p>Our hospital features cutting-edge medical equipment, surgical theaters, and comfortable recovery suites designed for optimal care.</p>
          </div>

          <div class="about-card fade-in">
            <div class="card-icon">👨‍⚕️</div>
            <h3>Expert Medical Specialists</h3>
            <p>Board-certified physicians, skilled nurses, and top consultants across Cardiology, Neurology, Pediatrics, Orthopedics, and more.</p>
          </div>

          <div class="about-card fade-in">
            <div class="card-icon">🌍</div>
            <h3>24/7 Emergency & Critical Care</h3>
            <p>Round-the-clock emergency response with rapid triage protocols to ensure you receive immediate attention when every second counts.</p>
          </div>
        </div>

        <div class="about-content">
          <div class="about-text fade-in">
            <h3>Why Choose HealthCare Plus?</h3>
            <p>
              Founded in 2010, HealthCare Plus has been at the forefront of medical innovation and patient-centered hospitality, serving over 500,000 patients with a 98% satisfaction rating.
            </p>
            <p>
              Our integrated reservation and clinical management system eliminates long waiting times, unites your electronic health records, and enables seamless communication between you and your care team.
            </p>
            <ul class="features-list">
              <li>✓ Same-day doctor appointment reservation</li>
              <li>✓ Encrypted digital health records & lab history</li>
              <li>✓ HD Telemedicine video consultations</li>
              <li>✓ Direct insurance claim submission & transparent billing</li>
            </ul>
          </div>

          <div class="about-image fade-in">
            <div class="image-placeholder">
              <div class="medical-elements">
                <span class="element">📋</span>
                <span class="element">💊</span>
                <span class="element">🩺</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Services Section -->
    <section id="services" class="services">
      <div class="container">
        <h2 class="section-title">Our Medical Services</h2>
        <div class="services-grid">
          <div class="service-card slide-up">
            <div class="service-number">01</div>
            <h3>Emergency & Trauma Care</h3>
            <p>Immediate medical attention for critical trauma and acute illnesses with dedicated resuscitation units.</p>
          </div>

          <div class="service-card slide-up">
            <div class="service-number">02</div>
            <h3>Cardiology & Heart Health</h3>
            <p>Comprehensive cardiac care including advanced catheterization labs, ECG, echocardiography, and rehab.</p>
          </div>

          <div class="service-card slide-up">
            <div class="service-number">03</div>
            <h3>Advanced Surgical Center</h3>
            <p>Minimally invasive and specialized surgical operations performed by renowned surgeons in sterile suites.</p>
          </div>

          <div class="service-card slide-up">
            <div class="service-number">04</div>
            <h3>Diagnostic & Imaging</h3>
            <p>Full-suite diagnostics including 3T MRI, 128-slice CT scans, ultrasound, and digital automated pathology.</p>
          </div>

          <div class="service-card slide-up">
            <div class="service-number">05</div>
            <h3>Pediatrics & Maternity</h3>
            <p>Complete maternal-fetal care, private birthing rooms, NICU facilities, and compassionate pediatric care.</p>
          </div>

          <div class="service-card slide-up">
            <div class="service-number">06</div>
            <h3>Orthopedics & Physical Therapy</h3>
            <p>Joint replacement, sports medicine, spinal wellness, and personalized rehabilitation programs.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Stats Section -->
    <section class="stats">
      <div class="container">
        <div class="stat-item">
          <div class="stat-number counter" data-target="500000">0</div>
          <p class="stat-label">Patients Served</p>
        </div>
        <div class="stat-item">
          <div class="stat-number counter" data-target="150">0</div>
          <p class="stat-label">Expert Doctors</p>
        </div>
        <div class="stat-item">
          <div class="stat-number counter" data-target="98">0</div>
          <p class="stat-label">% Patient Satisfaction</p>
        </div>
        <div class="stat-item">
          <div class="stat-number counter" data-target="50">0</div>
          <p class="stat-label">Medical Specializations</p>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="cta-section">
      <div class="container">
        <h2>Ready to Experience HealthCare Plus?</h2>
        <p>Book your appointment in minutes or sign in to your clinical portal</p>
        <div class="cta-buttons">
          <a href="login.jsp" class="btn btn-primary btn-large">Sign In to Portal</a>
          <a href="signup.jsp" class="btn btn-secondary btn-large">Create Patient Account</a>
        </div>
      </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="contact">
      <div class="container">
        <h2 class="section-title">Get in Touch</h2>
        <div class="contact-grid">
          <div class="contact-card fade-in">
            <div class="contact-icon">📍</div>
            <h3>Hospital Address</h3>
            <p>123 Medical Plaza, HealthCare City<br>State 12345</p>
          </div>

          <div class="contact-card fade-in">
            <div class="contact-icon">📞</div>
            <h3>Phone Numbers</h3>
            <p>Appointments: +1 (555) 123-4567<br>24/7 Emergency: +1 (555) 999-9999</p>
          </div>

          <div class="contact-card fade-in">
            <div class="contact-icon">✉️</div>
            <h3>Email Support</h3>
            <p>info@healthcareplus.com<br>reservations@healthcareplus.com</p>
          </div>

          <div class="contact-card fade-in">
            <div class="contact-icon">🕐</div>
            <h3>Operating Hours</h3>
            <p>OPD: Mon - Sat: 8:00 AM - 8:00 PM<br>Emergency & ER: Open 24/7/365</p>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <footer class="footer">
    <div class="container">
      <div class="footer-brand">
        <span class="logo-icon">🏥</span>
        <span class="brand-text">HealthCare Plus Hospital Reservation System</span>
      </div>
      <p>&copy; 2026 HealthCare Plus. All rights reserved. Built with modern web standards.</p>
      <div class="footer-links">
        <a href="login.jsp">Portal Sign In</a>
        <a href="signup.jsp">Register Account</a>
        <a href="#">Privacy Policy</a>
        <a href="#">Terms of Service</a>
      </div>
    </div>
  </footer>

  <script src="landing-script.js?v=5.0"></script>
</body>
</html>