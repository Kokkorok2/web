import { HashRouter } from '../router/HashRouter.js';
import { CourseService } from '../services/ItemService.js';
import { LikeController } from '../features/LikeController.js';
import { ItemView } from '../views/ItemView.js';

// Окрема сторінка course.html?id=1 (також працює #/item/1)
export function initCourse() {
  const root = document.querySelector('[data-course-root]');
  const service = new CourseService();
  const view = new ItemView({ root, service, likes: new LikeController(service), backHref: 'courses.html#/list' });

  const fromQuery = new URLSearchParams(window.location.search).get('id');
  const fromHash = /^\/item\/([^/]+)/.exec(HashRouter.parse().path)?.[1];
  view.show(fromQuery ?? fromHash ?? '1');
}
