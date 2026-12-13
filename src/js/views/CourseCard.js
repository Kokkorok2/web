import { h } from '../ui/dom.js';
import { formatPrice, prettify } from '../ui/format.js';
import { createLikeButton } from '../features/LikeController.js';

export function createCourseCard(course, { headingLevel = 3, href = null, likes = null } = {}) {
  const title = href ? h('a', { class: 'course-card__link', href }, course.title) : course.title;

  return h(
    'article',
    { class: 'course-card' },
    h(
      'div',
      { class: `course-card__media course-card__media--${course.category}`, 'aria-hidden': 'true' },
      h('span', { class: 'course-card__initial' }, course.title.charAt(0))
    ),
    h(
      'div',
      { class: 'course-card__body' },
      h('p', { class: 'course-card__category' }, prettify(course.category)),
      h(`h${headingLevel}`, { class: 'course-card__title' }, title),
      h('p', { class: 'course-card__level' }, `${course.level} · ${course.duration} h`),
      h(
        'div',
        { class: 'course-card__meta' },
        h('span', { class: 'course-card__rating' }, `★ ${course.rating.toFixed(1)}`),
        likes ? createLikeButton(course, likes) : null,
        h('span', { class: 'course-card__price' }, formatPrice(course.price))
      )
    )
  );
}
