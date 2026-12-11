/**
 * HealthCare Plus - Production Authentication & Portal Script
 * Authenticates real accounts with MySQL backend and stores unencrypted credentials for user management.
 */

document.addEventListener('DOMContentLoaded', () => {

  // =========================================================================
  // ELEMENT REFERENCES
  // =========================================================================
  const loginForm         = document.getElementById('loginForm');
  const signupForm        = document.getElementById('signupForm');
  const identifierInput   = document.getElementById('identifier');
  const passwordInput     = document.getElementById('password');
  const selectedRoleInput = document.getElementById('selectedRole');
  const roleIndicatorTag  = document.getElementById('roleIndicatorTag');
  const loginSubmitBtn    = document.getElementById('loginSubmitBtn');
  const signupSubmitBtn   = document.getElementById('signupSubmitBtn');
  const togglePasswordBtn = document.getElementById('togglePasswordBtn');
  const messageDiv        = document.getElementById('message');
  const roleTabs          = document.querySelectorAll('.role-tab');
  const usernameInput     = document.getElementById('username');
  const emailInput        = document.getElementById('email');
  const dobInput          = document.getElementById('date_of_birth');

  // =========================================================================
  // ROLE ICONS & TABS
  // =========================================================================
  const roleLabels = {
    patient: '👤 Patient',
    doctor:  '🩺 Doctor',
    admin:   '🛡️ Admin'
  };

  function setRole(role) {
    if (selectedRoleInput) selectedRoleInput.value = role;

    roleTabs.forEach(tab => {
      const isActive = tab.dataset.role === role;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    if (roleIndicatorTag) {
      roleIndicatorTag.textContent = roleLabels[role] || role;
      roleIndicatorTag.className = 'role-indicator-tag';
      if (role === 'doctor') roleIndicatorTag.classList.add('role-doctor');
      if (role === 'admin')  roleIndicatorTag.classList.add('role-admin');
    }

    if (identifierInput) {
      if (role === 'doctor') {
        identifierInput.placeholder = 'doctor@healthcareplus.com or Doctor Username';
      } else if (role === 'admin') {
        identifierInput.placeholder = 'admin@healthcareplus.com or Admin Username';
      } else {
        identifierInput.placeholder = 'Enter username (e.g. sam) or email';
      }
    }
    clearAllErrors();
  }

  roleTabs.forEach(tab => {
    tab.addEventListener('click', () => setRole(tab.dataset.role));
  });

  // Check URL query parameters for default role tab (e.g. login.html?role=doctor)
  const urlParams = new URLSearchParams(window.location.search);
  const initialRole = urlParams.get('role');
  if (initialRole && roleLabels[initialRole]) {
    setRole(initialRole);
  }

  // =========================================================================
  // TOGGLE PASSWORD VISIBILITY
  // =========================================================================
  if (togglePasswordBtn && passwordInput) {
    togglePasswordBtn.addEventListener('click', () => {
      const show = passwordInput.type === 'password';
      passwordInput.type = show ? 'text' : 'password';
      togglePasswordBtn.textContent = show ? '🙈' : '👁️';
    });
  }

  // Clear errors on input
  if (identifierInput) identifierInput.addEventListener('input', () => clearError('identifier'));
  if (passwordInput)   passwordInput.addEventListener('input',   () => clearError('password'));
  const fullNameInputEl = document.getElementById('fullName');
  if (fullNameInputEl) fullNameInputEl.addEventListener('input', () => clearError('fullName'));
  if (usernameInput)   usernameInput.addEventListener('input',   () => clearError('username'));
  if (emailInput)      emailInput.addEventListener('input',      () => clearError('email'));
  if (dobInput) {
    dobInput.addEventListener('input', () => clearError('date_of_birth'));
    dobInput.max = new Date().toISOString().split('T')[0];
    dobInput.min = '1900-01-01';
  }

  // =========================================================================
  // NAVIGATION HELPERS
  // =========================================================================
  function goToDashboard(role) {
    window.location.href = 'dashboard.html?role=' + encodeURIComponent(role || 'patient');
  }

  function goToLogin() {
    window.location.href = 'login.html';
  }

  // =========================================================================
  // LOGIN FORM SUBMISSION (Dual Engine: Java EE Tomcat Servlet / PHP MySQL)
  // =========================================================================
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAllErrors();

      const identifier  = identifierInput ? identifierInput.value.trim() : '';
      const password    = passwordInput   ? passwordInput.value          : '';
      const currentRole = (selectedRoleInput && selectedRoleInput.value) ? selectedRoleInput.value : 'patient';

      let valid = true;
      if (!identifier) {
        showError('identifier', 'Please enter your username, email, or hospital ID');
        valid = false;
      }
      if (!password) {
        showError('password', 'Password is required');
        valid = false;
      } else if (password.length < 4) {
        showError('password', 'Password must be at least 4 characters');
        valid = false;
      }
      if (!valid) return;

      const submitBtn = loginSubmitBtn || loginForm.querySelector('button[type="submit"]');
      const originalBtnHTML = submitBtn ? submitBtn.innerHTML : 'Sign In';

      // Detect Java EE / JSP / Tomcat mode (strict 8080 or .jsp extension)
      const isJsp = window.location.port === '8080' || window.location.pathname.endsWith('.jsp');

      if (isJsp) {
        // Sync local storage for client-side widgets
        const displayName = identifier.includes('@') ? identifier.split('@')[0] : identifier;
        const userObj = {
          username: identifier,
          full_name: displayName.charAt(0).toUpperCase() + displayName.slice(1),
          role: currentRole,
          email: identifier.includes('@') ? identifier : `${identifier}@healthcareplus.com`
        };
        localStorage.setItem('healthcare_user', JSON.stringify(userObj));
        localStorage.setItem('healthcare_role', currentRole);

        let roleField = loginForm.querySelector('input[name="role"]');
        if (!roleField) {
          roleField = document.createElement('input');
          roleField.type = 'hidden';
          roleField.name = 'role';
          loginForm.appendChild(roleField);
        }
        roleField.value = currentRole;

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.classList.add('loading');
          submitBtn.innerHTML = 'Signing in to Java EE...';
        }

        if (!loginForm.action || loginForm.action.endsWith('.html') || loginForm.action.endsWith('.php')) {
          loginForm.action = 'login';
        }
        loginForm.method = 'POST';
        loginForm.submit();
        return;
      }

      // PHP / Apache / MySQL Mode
      try {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.classList.add('loading');
        }

        const formData = new FormData();
        formData.append('identifier', identifier);
        formData.append('password', password);

        const response = await fetch('login_user.php', {
          method: 'POST',
          body: formData
        });

        const data = await response.json();

        if (response.ok && data.success) {
          const userObj = data.user;
          localStorage.setItem('healthcare_user', JSON.stringify(userObj));
          localStorage.setItem('healthcare_role', userObj.role || currentRole);

          showSuccess(`✅ ${data.message || 'Login successful!'}`);
          setTimeout(() => {
            goToDashboard(userObj.role || currentRole);
          }, 450);
          return;
        } else {
          // Strict database validation rejected credentials
          showErrorMsg(data.message || 'Invalid username/email or password.');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.classList.remove('loading');
            submitBtn.innerHTML = originalBtnHTML;
          }
        }
      } catch (err) {
        console.error('Database connection error:', err);
        showErrorMsg('⚠️ Unable to connect to hospital database. Please verify MySQL service is running.');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove('loading');
          submitBtn.innerHTML = originalBtnHTML;
        }
      }
    });
  }

  // =========================================================================
  // SIGNUP FORM SUBMISSION (Dual Engine: Java EE Tomcat Servlet / PHP MySQL)
  // =========================================================================
  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAllErrors();

      const username = usernameInput ? usernameInput.value.trim() : '';
      const fullNameInput = document.getElementById('fullName');
      const fullName = fullNameInput ? fullNameInput.value.trim() : '';
      const email    = emailInput    ? emailInput.value.trim()    : '';
      const password = passwordInput ? passwordInput.value        : '';
      const dob      = dobInput      ? dobInput.value             : '';
      const role     = (selectedRoleInput && selectedRoleInput.value) ? selectedRoleInput.value : 'patient';

      let valid = true;

      // Username validation
      if (!username || username.length < 3) {
        showError('username', 'Username must be at least 3 characters long');
        valid = false;
      } else if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        showError('username', 'Username can only contain letters, numbers, and underscores');
        valid = false;
      }

      // Full Name validation (prevent special characters like ;)
      if (fullName) {
        if (fullName.length < 2) {
          showError('fullName', 'Full name must be at least 2 characters long');
          valid = false;
        } else if (!/^[a-zA-Z\s\.\'\\,\-]+$/.test(fullName)) {
          showError('fullName', 'Full name can only contain letters, spaces, hyphens, periods, commas, and apostrophes');
          valid = false;
        }
      }

      // Email validation
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError('email', 'Please enter a valid email address');
        valid = false;
      }

      // Password validation
      if (!password || password.length < 4) {
        showError('password', 'Password must be at least 4 characters long');
        valid = false;
      }

      // Date of Birth validation
      if (!dob) {
        showError('date_of_birth', 'Please select your date of birth');
        valid = false;
      } else if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
        showError('date_of_birth', 'Date format must be YYYY-MM-DD');
        valid = false;
      } else {
        const birthDate = new Date(dob + 'T00:00:00');
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (isNaN(birthDate.getTime())) {
          showError('date_of_birth', 'Please enter a valid calendar date');
          valid = false;
        } else if (birthDate > today) {
          showError('date_of_birth', 'Date of birth cannot be in the future');
          valid = false;
        } else {
          const birthYear = birthDate.getFullYear();
          if (birthYear < 1900) {
            showError('date_of_birth', 'Please enter a realistic year (after 1900)');
            valid = false;
          }
        }
      }

      if (!valid) return;

      const submitBtn = signupSubmitBtn || signupForm.querySelector('button[type="submit"]');
      const originalBtnHTML = submitBtn ? submitBtn.innerHTML : 'Create Account';

      // Detect Java EE / JSP / Tomcat mode (strict 8080 or .jsp extension)
      const isJsp = window.location.port === '8080' || window.location.pathname.endsWith('.jsp');

      if (isJsp) {
        // Sync local storage for client-side widgets
        let roleField = signupForm.querySelector('input[name="role"]');
        if (!roleField) {
          roleField = document.createElement('input');
          roleField.type = 'hidden';
          roleField.name = 'role';
          signupForm.appendChild(roleField);
        }
        roleField.value = role;

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.classList.add('loading');
          submitBtn.innerHTML = 'Registering on Java EE...';
        }

        if (!signupForm.action || signupForm.action.endsWith('.html') || signupForm.action.endsWith('.php')) {
          signupForm.action = 'register';
        }
        signupForm.method = 'POST';
        signupForm.submit();
        return;
      }

      // PHP / Apache / MySQL Mode
      try {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.classList.add('loading');
        }

        const formData = new FormData();
        formData.append('username', username);
        formData.append('full_name', fullName);
        formData.append('email', email);
        formData.append('password', password);
        formData.append('date_of_birth', dob);
        formData.append('role', role);

        const response = await fetch('process_user.php', {
          method: 'POST',
          body: formData
        });

        const data = await response.json();

        if (response.ok && data.success) {
          showSuccess('✅ Account created successfully! Redirecting to login...');
          setTimeout(() => {
            window.location.href = data.redirect || 'login.html';
          }, 600);
        } else {
          showErrorMsg(data.message || 'Account creation failed. Please check your information.');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.classList.remove('loading');
            submitBtn.innerHTML = originalBtnHTML;
          }
        }
      } catch (err) {
        console.error('Registration database error:', err);
        showErrorMsg('⚠️ Database error during registration. Please ensure MySQL service is running.');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.classList.remove('loading');
          submitBtn.innerHTML = originalBtnHTML;
        }
      }
    });
  }

  // =========================================================================
  // HELPER FUNCTIONS
  // =========================================================================
  function showError(fieldId, msg) {
    const el = document.getElementById(fieldId + 'Error');
    if (el) { el.textContent = msg; el.style.display = 'flex'; }
  }

  function clearError(fieldId) {
    const el = document.getElementById(fieldId + 'Error');
    if (el) { el.textContent = ''; el.style.display = 'none'; }
  }

  function clearAllErrors() {
    ['identifier', 'password', 'username', 'email', 'date_of_birth'].forEach(clearError);
    if (messageDiv) {
      messageDiv.textContent = '';
      messageDiv.className = 'message';
      messageDiv.style.display = 'none';
    }
  }

  function showSuccess(msg) {
    if (messageDiv) {
      messageDiv.textContent = msg;
      messageDiv.className = 'message success';
      messageDiv.style.display = 'flex';
    }
  }

  function showErrorMsg(msg) {
    if (messageDiv) {
      messageDiv.textContent = msg;
      messageDiv.className = 'message error';
      messageDiv.style.display = 'flex';
    }
  }

});
