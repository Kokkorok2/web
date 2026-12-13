import { HashRouter } from '../router/HashRouter.js';
import { CourseService, ItemService } from '../services/ItemService.js';
import { LikeController } from '../features/LikeController.js';
import { ListView } from '../views/ListView.js';
import { ItemView } from '../views/ItemView.js';

export async function initCourses() {
  const root = document.querySelector('[data-courses-root]');
  const listSection = root.querySelector('[data-view="list"]');
  const itemSection = root.querySelector('[data-view="item"]');

  // Посилання з головної (courses.html?q=python) переводимо у hash-стан
  const legacyQuery = new URLSearchParams(window.location.search).get('q');
  if (legacyQuery && !window.location.hash) {
    const hash = HashRouter.build('/list', { q: legacyQuery });
    window.history.replaceState(null, '', `${window.location.pathname}${hash}`);
  }

  const courseService = new CourseService();
  const likes = new LikeController(courseService);

  const listView = new ListView({
    root: listSection,
    service: courseService,
    likes,
    onStateChange: (state, options) => router.navigate('/list', state, options)
  });
  const itemView = new ItemView({ root: itemSection, service: courseService, likes, backHref: '#/list' });

  try {
    const { items } = await new ItemService('categories').list({ _limit: 50 });
    listView.setCategories(items);
  } catch {
    // без категорій фільтр лишається з одним пунктом; помилку покаже сам список
  }

  const showView = (name) => {
    listSection.hidden = name !== 'list';
    itemSection.hidden = name !== 'item';
    if (name === 'list') itemView.restoreTitle();
  };

  const router = new HashRouter([
    [
      '/list',
      ({ query }) => {
        showView('list');
        listView.show(query);
      }
    ],
    [
      '/item/:id',
      ({ params }) => {
        showView('item');
        itemView.show(params.id);
      }
    ]
  ]);
  router.start();
}
