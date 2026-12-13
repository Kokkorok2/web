import { h } from '../ui/dom.js';

// Кнопкова пагінація з вікном сторінок і "…"
export class Paginator {
  constructor(container, { onChange }) {
    this.container = container;
    this.onChange = onChange;
  }

  static pages(current, total) {
    if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
    const pages = new Set([1, total, current - 1, current, current + 1]);
    const sorted = [...pages].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);
    return sorted.flatMap((page, index) => (index > 0 && page - sorted[index - 1] > 1 ? ['…', page] : [page]));
  }

  update({ page, pages }) {
    if (pages <= 1) {
      this.container.replaceChildren();
      return;
    }

    const button = (label, target, { current = false, disabled = false, text = label } = {}) =>
      h(
        'li',
        { class: 'paginator__item' },
        h(
          'button',
          {
            class: 'paginator__button',
            type: 'button',
            'aria-label': label,
            'aria-current': current ? 'page' : null,
            disabled,
            onClick: () => this.onChange(target)
          },
          text
        )
      );

    const items = Paginator.pages(page, pages).map((item) =>
      item === '…'
        ? h('li', { class: 'paginator__item paginator__item--gap', 'aria-hidden': 'true' }, '…')
        : button(`Page ${item}`, item, { current: item === page, text: String(item) })
    );

    this.container.replaceChildren(
      h(
        'ul',
        { class: 'paginator__list' },
        button('Previous page', page - 1, { disabled: page <= 1, text: '‹' }),
        ...items,
        button('Next page', page + 1, { disabled: page >= pages, text: '›' })
      )
    );
  }
}
