// Login, registration and profile pages.

import { getUser, login, logout, register } from './api.js';
import { errorAlertHTML } from './components.js';
import { escapeHtml, formatDate, getParam, isEmail } from './utils.js';

function setBusy(button, label) {
  button.disabled = true;
  button.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>${escapeHtml(label)}`;
}

function setIdle(button, label) {
  button.disabled = false;
  button.textContent = label;
}

function setInvalid(input, invalid) {
  input.classList.toggle('is-invalid', invalid);
  if (invalid) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

function clearInvalid(input) {
  setInvalid(input, false);
}

function redirectTarget(fallback) {
  const value = getParam('redirect');
  if (!value) return fallback;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith('//') || value.startsWith('\\\\')) {
    return fallback;
  }
  return value;
}

function showFormError(area, message) {
  if (!area) return;
  area.innerHTML = errorAlertHTML(message, false);
}

/* ------------------------------------------------------------------ */
/* Log in                                                              */
/* ------------------------------------------------------------------ */

export function initLoginPage() {
  if (getUser()) {
    window.location.replace('profile.html');
    return;
  }

  const form = document.getElementById('login-form');
  const email = document.getElementById('login-email');
  const password = document.getElementById('login-password');
  const errorArea = document.getElementById('login-error');
  if (!form || !email || !password) return;

  const button = form.querySelector('button[type="submit"]');

  [email, password].forEach((input) => input.addEventListener('input', () => clearInvalid(input)));

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (errorArea) errorArea.innerHTML = '';

    const badEmail = !isEmail(email.value);
    const badPassword = password.value.length < 6;

    setInvalid(email, badEmail);
    setInvalid(password, badPassword);

    if (badEmail) return email.focus();
    if (badPassword) return password.focus();

    setBusy(button, 'Logging in…');
    try {
      await login(email.value, password.value);
      window.location.assign(redirectTarget('profile.html'));
    } catch (error) {
      showFormError(errorArea, error.message || 'Could not log in. Try again.');
      setIdle(button, 'Log in');
    }
  });
}

/* ------------------------------------------------------------------ */
/* Create account                                                      */
/* ------------------------------------------------------------------ */

export function initRegisterPage() {
  if (getUser()) {
    window.location.replace('profile.html');
    return;
  }

  const form = document.getElementById('register-form');
  const name = document.getElementById('register-name');
  const email = document.getElementById('register-email');
  const password = document.getElementById('register-password');
  const confirm = document.getElementById('register-confirm');
  const errorArea = document.getElementById('register-error');
  if (!form || !name || !email || !password || !confirm) return;

  const button = form.querySelector('button[type="submit"]');

  [name, email, password, confirm].forEach((input) =>
    input.addEventListener('input', () => clearInvalid(input)),
  );

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (errorArea) errorArea.innerHTML = '';

    const badName = name.value.trim().length === 0;
    const badEmail = !isEmail(email.value);
    const badPassword = password.value.length < 8;
    const badConfirm = !confirm.value || confirm.value !== password.value;

    setInvalid(name, badName);
    setInvalid(email, badEmail);
    setInvalid(password, badPassword);
    setInvalid(confirm, badConfirm);

    if (badName) return name.focus();
    if (badEmail) return email.focus();
    if (badPassword) return password.focus();
    if (badConfirm) return confirm.focus();

    setBusy(button, 'Creating account…');
    try {
      await register({ name: name.value, email: email.value, password: password.value });
      window.location.assign(redirectTarget('profile.html'));
    } catch (error) {
      showFormError(errorArea, error.message || 'Could not create your account. Try again.');
      setIdle(button, 'Create account');
    }
  });
}

/* ------------------------------------------------------------------ */
/* Profile                                                             */
/* ------------------------------------------------------------------ */

export function initProfilePage() {
  const body = document.getElementById('profile-body');
  if (!body) return;

  const user = getUser();

  if (!user) {
    body.innerHTML = `
      <div class="card text-center p-5">
        <h2 class="h5">You are not logged in</h2>
        <p class="text-secondary">Log in to see your account.</p>
        <div><a class="btn btn-primary" href="login.html">Log in</a></div>
      </div>`;
    return;
  }

  const initial = (user.name || '?').trim().charAt(0).toUpperCase() || '?';
  const joined = user.joined ? formatDate(user.joined, { month: 'short', year: 'numeric' }) : 'Dec 2026';

  body.innerHTML = `
    <div class="row">
      <div class="col-lg-6">
        <section class="card p-4">
          <div class="d-flex align-items-center gap-3 mb-3">
            <div class="rounded-circle mk-tint text-primary fw-bold fs-4 d-flex align-items-center justify-content-center" style="width:56px;height:56px">${escapeHtml(initial)}</div>
            <div>
              <h2 class="h5 mb-0">${escapeHtml(user.name)}</h2>
              <span class="small text-secondary">${escapeHtml(user.email)}</span>
            </div>
          </div>
          <dl class="row mb-3">
            <dt class="col-5 text-secondary fw-normal">Full name</dt><dd class="col-7">${escapeHtml(user.name)}</dd>
            <dt class="col-5 text-secondary fw-normal">Email</dt><dd class="col-7">${escapeHtml(user.email)}</dd>
            <dt class="col-5 text-secondary fw-normal">Member since</dt><dd class="col-7">${joined}</dd>
          </dl>
          <div class="d-flex gap-2">
            <a class="btn btn-primary" href="orders.html">My orders</a>
            <button type="button" class="btn btn-outline-secondary" id="logout-button">Log out</button>
          </div>
        </section>
      </div>
    </div>`;

  document.getElementById('logout-button')?.addEventListener('click', () => {
    logout();
    window.location.assign('../index.html');
  });
}
