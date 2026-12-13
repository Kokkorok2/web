import { h } from '../ui/dom.js';
import { formatPrice } from '../ui/format.js';
import { renderState } from '../ui/states.js';
import { createCourseCard } from './CourseCard.js';

const section = (id, title, ...children) =>
  h(
    'section',
    { class: 'course-section', 'aria-labelledby': id },
    h('h2', { class: 'course-section__title', id }, title),
    ...children
  );

const fact = (term, ...value) =>
  h('div', { class: 'course-facts__row' }, h('dt', { class: 'course-facts__term' }, term), h('dd', { class: 'course-facts__value' }, ...value));

export class ItemView {
  constructor({ root, service, likes, backHref }) {
    this.root = root;
    this.service = service;
    this.likes = likes;
    this.backHref = backHref;
    this.requestId = 0;
    this.baseTitle = document.title;
  }

  async show(id) {
    const token = ++this.requestId;
    renderState(this.root, { type: 'loading', message: 'Loading course…' });

    try {
      const course = await this.service.getDetails(id);
      if (token !== this.requestId) return;
      this.render(course);
    } catch (error) {
      if (token !== this.requestId) return;
      if (error.status === 404) {
        renderState(this.root, {
          type: 'empty',
          message: 'This course does not exist.',
          action: { label: 'Back to all courses', href: this.backHref }
        });
      } else {
        renderState(this.root, { type: 'error', message: error.message, onRetry: () => this.show(id) });
      }
    }
  }

  restoreTitle() {
    document.title = this.baseTitle;
  }

  render(course) {
    const { instructor, reviews = [] } = course;
    const title = h('h1', { class: 'course-details__title', tabindex: '-1' }, course.title);

    const summary = h(
      'aside',
      { class: 'course-details__summary', 'aria-label': 'Course summary' },
      createCourseCard(course, { headingLevel: 2, likes: this.likes }),
      h(
        'dl',
        { class: 'course-facts' },
        fact('Duration', h('time', { datetime: `PT${course.duration}H` }, `${course.duration} hours`)),
        fact('Level', course.level),
        fact('Price', formatPrice(course.price)),
        fact('Rating', `${course.rating.toFixed(1)} (${course.reviewsCount} reviews)`)
      ),
      h('a', { class: 'button button--primary', href: `enrollment.html?course=${course.id}` }, 'Enroll now')
    );

    const content = h(
      'div',
      { class: 'course-details__content' },
      section('about-title', 'About this course', h('p', { class: 'course-section__text' }, course.description)),
      section(
        'learn-title',
        'What you will learn',
        h('ul', { class: 'check-list' }, ...course.learn.map((point) => h('li', { class: 'check-list__item' }, point)))
      ),
      instructor ? this.renderInstructor(instructor) : null,
      section(
        'reviews-title',
        'Student reviews',
        reviews.length
          ? h(
              'ul',
              { class: 'reviews__list' },
              ...reviews.map((review) =>
                h(
                  'li',
                  { class: 'reviews__item' },
                  h(
                    'figure',
                    { class: 'review' },
                    h('blockquote', { class: 'review__text' }, review.text),
                    h(
                      'figcaption',
                      { class: 'review__author' },
                      h('span', {}, review.author),
                      h('span', {}, `⭐ ${review.rating.toFixed(1)}`)
                    )
                  )
                )
              )
            )
          : h('p', { class: 'text-muted' }, 'No reviews yet.')
      )
    );

    this.root.replaceChildren(
      h(
        'nav',
        { class: 'breadcrumbs', 'aria-label': 'Breadcrumb' },
        h(
          'ol',
          { class: 'breadcrumbs__list' },
          h('li', { class: 'breadcrumbs__item' }, h('a', { class: 'breadcrumbs__link', href: this.backHref }, 'All Courses')),
          h('li', { class: 'breadcrumbs__item', 'aria-current': 'page' }, course.title)
        )
      ),
      h(
        'article',
        { class: 'course-details' },
        h('header', { class: 'course-details__header' }, title),
        h('div', { class: 'course-details__layout' }, summary, content)
      )
    );

    document.title = `${course.title} | ${this.baseTitle}`;
    title.focus();
  }

  renderInstructor(instructor) {
    return h(
      'section',
      { class: 'course-section instructor', 'aria-labelledby': 'instructor-title' },
      h('h2', { class: 'course-section__title', id: 'instructor-title' }, 'Instructor'),
      h('p', { class: 'instructor__name' }, `${instructor.name} · ${instructor.title}`),
      h(
        'ul',
        { class: 'instructor__stats' },
        h('li', {}, `⭐ ${instructor.rating.toFixed(1)} Instructor Rating`),
        h('li', {}, `👥 ${instructor.students.toLocaleString('en-US')}+ Students`),
        h('li', {}, `📚 ${instructor.courses} Courses`)
      ),
      h('p', { class: 'instructor__bio' }, instructor.bio)
    );
  }
}
