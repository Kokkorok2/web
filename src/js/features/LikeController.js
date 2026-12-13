import { h } from '../ui/dom.js';
import { notify } from '../ui/notify.js';

// Які курси вподобав поточний користувач (localStorage)
export class LikedStore {
  constructor(key = 'itcourses:liked') {
    this.key = key;
    this.ids = new Set();
    try {
      this.ids = new Set(JSON.parse(localStorage.getItem(key) ?? '[]'));
    } catch {
      this.ids = new Set();
    }
  }

  has(id) {
    return this.ids.has(String(id));
  }

  set(id, liked) {
    if (liked) this.ids.add(String(id));
    else this.ids.delete(String(id));
    try {
      localStorage.setItem(this.key, JSON.stringify([...this.ids]));
    } catch {
      // ігноруємо помилки сховища
    }
  }
}

// Оптимістичне оновлення: UI міняється одразу, при помилці API відкочується
export class LikeController {
  constructor(service, store = new LikedStore()) {
    this.service = service;
    this.store = store;
  }

  isLiked(id) {
    return this.store.has(id);
  }

  async toggle(course, render) {
    const wasLiked = this.store.has(course.id);
    const previousLikes = course.likes;

    course.likes = Math.max(0, previousLikes + (wasLiked ? -1 : 1));
    this.store.set(course.id, !wasLiked);
    render();

    try {
      await this.service.patch(course.id, { likes: course.likes });
    } catch (error) {
      course.likes = previousLikes;
      this.store.set(course.id, wasLiked);
      render();
      throw error;
    }
  }
}

export function createLikeButton(course, likes) {
  const count = h('span', { class: 'like-button__count' });
  const button = h('button', { class: 'like-button', type: 'button' }, h('span', { 'aria-hidden': 'true' }, '♥'), count);
  let pending = false;

  const render = () => {
    button.setAttribute('aria-pressed', String(likes.isLiked(course.id)));
    button.setAttribute('aria-label', `Like ${course.title} (${course.likes} likes)`);
    count.textContent = String(course.likes);
  };

  button.addEventListener('click', async () => {
    if (pending) return;
    pending = true;
    button.setAttribute('aria-busy', 'true');
    try {
      await likes.toggle(course, render);
    } catch {
      notify('Could not save your like. The change was rolled back.', 'error');
    } finally {
      pending = false;
      button.removeAttribute('aria-busy');
    }
  });

  render();
  return button;
}
