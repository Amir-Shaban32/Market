// Small shared helpers used across the storefront.

export function money(value) {
  const amount = Number(value) || 0;
  return 'EGP ' + amount.toLocaleString('en-US');
}

export function escapeHtml(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  );
}

export function getParam(name, fallback = '') {
  const value = new URLSearchParams(window.location.search).get(name);
  return value === null ? fallback : value;
}

export function formatDate(value, options = { day: '2-digit', month: 'short', year: 'numeric' }) {
  if (!value) return '—';
  const normalized =
    typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? value + 'T00:00:00Z'
      : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' });
}

export function capitalize(value) {
  const text = String(value ?? '');
  return text ? text[0].toUpperCase() + text.slice(1) : '';
}

export function isEmail(value) {
  return /^\S+@\S+\.\S+$/.test(String(value ?? '').trim());
}
