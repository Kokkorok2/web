import { h } from './dom.js';

let region;

// Тимчасові повідомлення (toast) з aria-live
export function notify(message, type = 'info', timeout = 4000) {
  if (!region) {
    region = h('div', { class: 'toast-region', role: 'status', 'aria-live': 'polite' });
    document.body.append(region);
  }
  const toast = h('p', { class: `toast toast--${type}` }, message);
  region.append(toast);
  setTimeout(() => toast.remove(), timeout);
}
