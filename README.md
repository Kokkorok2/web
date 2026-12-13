# ITCourses

Online IT Courses Catalog. Lab 4: JS interactivity and API (json-server).

## Run

```bash
npm install
npm start        # json-server (http://localhost:3001) + Vite dev server
```

Separately: `npm run api` starts json-server with `db.json`, `npm run dev` starts Vite.
The API address can be changed with `VITE_API_URL` (see `.env.example`).
Other scripts: `npm run build`, `npm run lint`.

## Features

- Data from json-server through axios (`src/js/api/http.js`), nothing is hardcoded in JS.
- Classes: `ItemService` / `CourseService`, `ListView`, `ItemView`, `Paginator`, `HashRouter`, `RequestCache`, `EnrollmentForm`, `LikeController`.
- Courses page: search (`q`, debounced), filters by category and level, sorting, button pagination (8 per page).
- State of the list lives in the URL: `courses.html#/list?q=python&category=development&sort=price-asc&page=2`.
- Hash router without libraries: `#/list`, `#/item/1`. `course.html?id=1` shows the same details view.
- Request cache (in-memory + localStorage, TTL 60 s, invalidated after POST/PATCH).
- Loading, error (with retry) and empty states, toast notifications, `aria-live` regions.
- Enrollment form: `required`, `pattern`, `minlength`, `maxlength`, `min`/`max`, custom messages, `aria-invalid`, focus on the first invalid field. Draft and sent enrollments are kept in localStorage, the enrollment is sent with POST to `/enrollments`.
- Like button with optimistic UI: the counter changes immediately and is rolled back if PATCH fails (stop json-server to see it).

## Structure

- `db.json` courses, instructors, categories, reviews, enrollments
- `src/js/api`, `services`, `router`, `views`, `forms`, `features`, `ui`, `pages`, entry `app.js`
- `src/styles` SCSS (7-1), see Lab 3
