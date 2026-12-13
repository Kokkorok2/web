import { h } from './dom.js';

// Індикатори loading / error / empty
export function renderState(container, { type, message, onRetry, action }) {
  const isError = type === 'error';
  const children = [];

  if (type === 'loading') {
    children.push(h('span', { class: 'state__spinner', 'aria-hidden': 'true' }));
  }
  children.push(h('p', { class: 'state__message' }, message));

  if (onRetry) {
    children.push(h('button', { class: 'button button--primary', type: 'button', onClick: onRetry }, 'Try again'));
  }
  if (action) {
    children.push(
      action.href
        ? h('a', { class: 'button', href: action.href }, action.label)
        : h('button', { class: 'button', type: 'button', onClick: action.onClick }, action.label)
    );
  }

  container.replaceChildren(
    h('div', { class: `state state--${type}`, role: isError ? 'alert' : 'status' }, ...children)
  );
}

export const clearState = (container) => container.replaceChildren();
