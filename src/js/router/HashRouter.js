// Простий hash-роутер: #/list?q=python&page=2, #/item/3
const toRoute = ([pattern, handler]) => {
  const keys = [];
  const source = pattern.replace(/:(\w+)/g, (_, key) => {
    keys.push(key);
    return '([^/]+)';
  });
  return { regex: new RegExp(`^${source}$`), keys, handler };
};

export class HashRouter {
  constructor(routes, { fallback = '/list' } = {}) {
    this.routes = routes.map(toRoute);
    this.fallback = fallback;
    this.handleChange = this.handleChange.bind(this);
  }

  static parse(hash = window.location.hash) {
    const raw = hash.replace(/^#/, '') || '/';
    const [path, queryString = ''] = raw.split('?');
    return { path, query: Object.fromEntries(new URLSearchParams(queryString)) };
  }

  static build(path, query = {}) {
    const entries = Object.entries(query).filter(([, value]) => value !== '' && value !== undefined && value !== null);
    const queryString = new URLSearchParams(entries).toString();
    return `#${path}${queryString ? `?${queryString}` : ''}`;
  }

  start() {
    window.addEventListener('hashchange', this.handleChange);
    this.handleChange();
  }

  // replace: true змінює адресу без нового запису в історії (для введення в пошук)
  navigate(path, query = {}, { replace = false } = {}) {
    const hash = HashRouter.build(path, query);
    if (replace) {
      window.history.replaceState(null, '', hash);
      this.handleChange();
    } else {
      window.location.hash = hash;
    }
  }

  handleChange() {
    const { path, query } = HashRouter.parse();
    for (const route of this.routes) {
      const match = route.regex.exec(path);
      if (match) {
        const params = Object.fromEntries(route.keys.map((key, index) => [key, decodeURIComponent(match[index + 1])]));
        route.handler({ params, query });
        return;
      }
    }
    this.navigate(this.fallback, {}, { replace: true });
  }
}
