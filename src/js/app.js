import { initHome } from './pages/home.js';
import { initCourses } from './pages/courses.js';
import { initCourse } from './pages/course.js';
import { initEnrollment } from './pages/enrollment.js';

const pages = {
  home: initHome,
  courses: initCourses,
  course: initCourse,
  enrollment: initEnrollment
};

pages[document.body.dataset.page]?.();
