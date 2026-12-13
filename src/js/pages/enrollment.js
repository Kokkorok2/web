import { CourseService, ItemService } from '../services/ItemService.js';
import { EnrollmentForm } from '../forms/EnrollmentForm.js';

export function initEnrollment() {
  const form = document.querySelector('[data-enrollment-form]');
  const preselectedCourse = new URLSearchParams(window.location.search).get('course') ?? '';

  new EnrollmentForm({
    form,
    courseService: new CourseService(),
    enrollmentService: new ItemService('enrollments'),
    preselectedCourse
  }).init();
}
