import { http } from '../api/http.js';
import { RequestCache } from '../api/cache.js';

export const sharedCache = new RequestCache();

const clean = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );

const cacheKey = (path, params) => `${path}?${new URLSearchParams(params)}`;

// Універсальний сервіс для ресурсу json-server
export class ItemService {
  constructor(resource, { client = http, cache = sharedCache } = {}) {
    this.resource = resource;
    this.client = client;
    this.cache = cache;
  }

  async list(params = {}) {
    const query = clean(params);
    const key = cacheKey(`/${this.resource}`, query);
    const hit = this.cache.get(key);
    if (hit) return hit;

    const response = await this.client.get(`/${this.resource}`, { params: query });
    const result = {
      items: response.data,
      total: Number(response.headers['x-total-count'] ?? response.data.length)
    };
    this.cache.set(key, result);
    return result;
  }

  async get(id, params = {}) {
    const query = clean(params);
    const key = cacheKey(`/${this.resource}/${id}`, query);
    const hit = this.cache.get(key);
    if (hit) return hit;

    const { data } = await this.client.get(`/${this.resource}/${id}`, { params: query });
    this.cache.set(key, data);
    return data;
  }

  async create(payload) {
    const { data } = await this.client.post(`/${this.resource}`, payload);
    this.cache.invalidate(`/${this.resource}`);
    return data;
  }

  async patch(id, payload) {
    const { data } = await this.client.patch(`/${this.resource}/${id}`, payload);
    this.cache.invalidate(`/${this.resource}`);
    return data;
  }
}

export class CourseService extends ItemService {
  constructor(options) {
    super('courses', options);
  }

  // Курс разом з інструктором і відгуками
  getDetails(id) {
    return this.get(id, { _expand: 'instructor', _embed: 'reviews' });
  }
}
