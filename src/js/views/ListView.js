import { h, debounce } from '../ui/dom.js';
import { renderState, clearState } from '../ui/states.js';
import { createCourseCard } from './CourseCard.js';
import { Paginator } from './Paginator.js';

export const PER_PAGE = 8;

export const SORTS = {
  popular: { _sort: 'likes', _order: 'desc' },
  rating: { _sort: 'rating', _order: 'desc' },
  'price-asc': { _sort: 'price', _order: 'asc' },
  'price-desc': { _sort: 'price', _order: 'desc' },
  title: { _sort: 'title', _order: 'asc' }
};

const DEFAULT_STATE = { q: '', category: '', level: '', sort: 'popular', page: 1 };

export function normalizeState(query = {}) {
  const page = Number.parseInt(query.page, 10);
  return {
    q: (query.q ?? '').trim(),
    category: query.category ?? '',
    level: query.level ?? '',
    sort: query.sort in SORTS ? query.sort : DEFAULT_STATE.sort,
    page: Number.isInteger(page) && page > 0 ? page : 1
  };
}

// Стан списку (пошук, фільтри, сортування, сторінка) живе в URL;
// ListView лише відображає його і повідомляє про зміни через onStateChange
export class ListView {
  constructor({ root, service, likes, onStateChange }) {
    this.service = service;
    this.likes = likes;
    this.onStateChange = onStateChange;
    this.state = { ...DEFAULT_STATE };
    this.requestId = 0;

    this.form = root.querySelector('[data-filters]');
    this.status = root.querySelector('[data-status]');
    this.list = root.querySelector('[data-list]');
    this.count = root.querySelector('[data-count]');
    this.paginator = new Paginator(root.querySelector('[data-paginator]'), {
      onChange: (page) => {
        this.onStateChange({ ...this.state, page }, { replace: false });
        this.list.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    this.bindControls();
  }

  bindControls() {
    const emitFilters = () => {
      const data = new FormData(this.form);
      this.onStateChange({ ...Object.fromEntries(data), page: 1 }, { replace: true });
    };
    // один debounce на всі натискання клавіш у полі пошуку
    this.form.querySelector('[name="q"]').addEventListener('input', debounce(emitFilters, 300));
    this.form.addEventListener('change', (event) => {
      if (event.target.name !== 'q') emitFilters();
    });
    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      emitFilters();
    });
    this.form.querySelector('[data-reset]').addEventListener('click', () => {
      this.onStateChange({ ...DEFAULT_STATE }, { replace: false });
    });
  }

  setCategories(categories) {
    const select = this.form.elements.category;
    select.replaceChildren(
      h('option', { value: '' }, 'All categories'),
      ...categories.map((category) => h('option', { value: category.id }, category.name))
    );
    select.value = this.state.category;
  }

  syncControls() {
    for (const name of ['q', 'category', 'level', 'sort']) {
      const control = this.form.elements[name];
      if (control.value !== this.state[name]) control.value = this.state[name];
    }
  }

  async show(query) {
    this.state = normalizeState(query);
    this.syncControls();
    await this.load();
  }

  buildParams() {
    const { q, category, level, sort, page } = this.state;
    return { q, category, level, ...SORTS[sort], _page: page, _limit: PER_PAGE };
  }

  async load() {
    const token = ++this.requestId;
    this.list.replaceChildren();
    this.list.setAttribute('aria-busy', 'true');
    this.paginator.update({ page: 1, pages: 1 });
    renderState(this.status, { type: 'loading', message: 'Loading courses…' });

    try {
      const { items, total } = await this.service.list(this.buildParams());
      if (token !== this.requestId) return;

      const pages = Math.max(1, Math.ceil(total / PER_PAGE));
      if (this.state.page > pages) {
        this.onStateChange({ ...this.state, page: pages }, { replace: true });
        return;
      }
      this.render(items, total, pages);
    } catch (error) {
      if (token !== this.requestId) return;
      this.count.textContent = '';
      renderState(this.status, { type: 'error', message: error.message, onRetry: () => this.load() });
    } finally {
      if (token === this.requestId) this.list.removeAttribute('aria-busy');
    }
  }

  render(items, total, pages) {
    this.count.textContent = `${total} ${total === 1 ? 'course' : 'courses'} found`;

    if (items.length === 0) {
      renderState(this.status, {
        type: 'empty',
        message: 'No courses match your filters.',
        action: { label: 'Reset filters', onClick: () => this.onStateChange({ ...DEFAULT_STATE }, { replace: false }) }
      });
      return;
    }

    clearState(this.status);
    this.list.replaceChildren(
      ...items.map((course) =>
        h(
          'li',
          { class: 'cards-grid__item' },
          createCourseCard(course, { headingLevel: 2, href: `#/item/${course.id}`, likes: this.likes })
        )
      )
    );
    this.paginator.update({ page: this.state.page, pages });
  }
}
