import { h } from '../ui/dom.js';
import { renderState, clearState } from '../ui/states.js';
import { CourseService } from '../services/ItemService.js';
import { LikeController } from '../features/LikeController.js';
import { createCourseCard } from '../views/CourseCard.js';

export async function initHome() {
  const list = document.querySelector('[data-featured]');
  const status = document.querySelector('[data-featured-status]');
  const service = new CourseService();
  const likes = new LikeController(service);

  const load = async () => {
    renderState(status, { type: 'loading', message: 'Loading courses…' });
    try {
      const { items } = await service.list({ _sort: 'likes', _order: 'desc', _limit: 4 });
      clearState(status);
      list.replaceChildren(
        ...items.map((course) =>
          h(
            'li',
            { class: 'cards-grid__item' },
            createCourseCard(course, { headingLevel: 3, href: `courses.html#/item/${course.id}`, likes })
          )
        )
      );
    } catch (error) {
      renderState(status, { type: 'error', message: error.message, onRetry: load });
    }
  };

  await load();
}
