import { h } from '../ui/dom.js';
import { formatPrice } from '../ui/format.js';
import { renderState } from '../ui/states.js';

const DRAFT_KEY = 'itcourses:enrollment-draft';
const HISTORY_KEY = 'itcourses:enrollments';

export class EnrollmentForm {
  constructor({ form, courseService, enrollmentService, preselectedCourse = '' }) {
    this.form = form;
    this.courseService = courseService;
    this.enrollmentService = enrollmentService;
    this.preselectedCourse = preselectedCourse;
    this.courses = [];

    this.status = form.querySelector('[data-form-status]');
    this.submitButton = form.querySelector('[type="submit"]');
    this.confirmation = document.querySelector('[data-confirmation]');
    this.summaryBody = document.querySelector('[data-summary-body]');
    this.summaryTotal = document.querySelector('[data-summary-total]');
    this.controls = [...form.querySelectorAll('[data-validate]')];
  }

  async init() {
    this.form.addEventListener('submit', (event) => this.onSubmit(event));
    for (const control of this.controls) {
      control.addEventListener('blur', () => this.validateControl(control));
      control.addEventListener('input', () => {
        if (control.hasAttribute('aria-invalid')) this.validateControl(control);
      });
    }
    this.form.addEventListener('input', () => this.saveDraft());
    this.form.addEventListener('change', () => {
      this.saveDraft();
      this.renderSummary();
    });

    await this.loadCourses();
    this.restoreDraft();
    this.renderSummary();
  }

  async loadCourses() {
    const select = this.form.elements.course;
    try {
      const { items } = await this.courseService.list({ _sort: 'title', _order: 'asc', _limit: 100 });
      this.courses = items;
      select.replaceChildren(
        h('option', { value: '' }, 'Select a course…'),
        ...items.map((course) => h('option', { value: String(course.id) }, `${course.title} (${formatPrice(course.price)})`))
      );
    } catch (error) {
      this.setStatus(`Courses could not be loaded: ${error.message}`, 'error');
    }
  }

  // ---------- валідація ----------
  getMessage(control) {
    const { validity } = control;
    const label = control.dataset.label ?? 'This field';
    if (validity.valueMissing) {
      return control.type === 'checkbox' ? 'You must accept the Terms of Service.' : `${label} is required.`;
    }
    if (validity.typeMismatch) return 'Enter a valid email address, for example jane@example.com.';
    if (validity.tooShort) return `${label} must be at least ${control.minLength} characters long.`;
    if (validity.patternMismatch) return control.dataset.patternMessage ?? `${label} has an invalid format.`;
    if (validity.rangeUnderflow) return `${label} must be at least ${control.min}.`;
    if (validity.rangeOverflow) return `${label} must be at most ${control.max}.`;
    if (validity.badInput || validity.stepMismatch) return `${label} must be a whole number.`;
    return control.validationMessage;
  }

  validateControl(control) {
    const valid = control.checkValidity();
    const error = document.getElementById(`${control.id}-error`);
    if (valid) {
      control.removeAttribute('aria-invalid');
      if (error) error.textContent = '';
    } else {
      control.setAttribute('aria-invalid', 'true');
      if (error) error.textContent = this.getMessage(control);
    }
    return valid;
  }

  // ---------- чернетка у localStorage ----------
  saveDraft() {
    const { name, email, course, experience, weeklyHours } = this.form.elements;
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          name: name.value,
          email: email.value,
          course: course.value,
          experience: experience.value,
          weeklyHours: weeklyHours.value
        })
      );
    } catch {
      // чернетка необов'язкова
    }
  }

  restoreDraft() {
    let draft = {};
    try {
      draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? '{}');
    } catch {
      draft = {};
    }
    const { elements } = this.form;
    if (draft.name) elements.name.value = draft.name;
    if (draft.email) elements.email.value = draft.email;
    if (draft.experience) elements.experience.value = draft.experience;
    if (draft.weeklyHours) elements.weeklyHours.value = draft.weeklyHours;
    const course = this.preselectedCourse || draft.course;
    if (course && this.courses.some((item) => String(item.id) === String(course))) {
      elements.course.value = String(course);
    }
  }

  // ---------- підсумок замовлення ----------
  renderSummary() {
    const selected = this.courses.find((course) => String(course.id) === this.form.elements.course.value);
    if (!selected) {
      this.summaryBody.replaceChildren(
        h('tr', {}, h('td', { colspan: '3', class: 'text-muted' }, 'No course selected yet.'))
      );
      this.summaryTotal.textContent = formatPrice(0);
      return;
    }
    this.summaryBody.replaceChildren(
      h('tr', {}, h('th', { scope: 'row' }, selected.title), h('td', {}, selected.level), h('td', {}, formatPrice(selected.price)))
    );
    this.summaryTotal.textContent = formatPrice(selected.price);
  }

  // ---------- відправка ----------
  setStatus(message, type = 'info') {
    this.status.textContent = message;
    this.status.className = `form-status form-status--${type}`;
  }

  async onSubmit(event) {
    event.preventDefault();
    this.confirmation.hidden = true;

    const invalid = this.controls.filter((control) => !this.validateControl(control));
    if (invalid.length > 0) {
      invalid[0].focus();
      this.setStatus(`Please fix ${invalid.length} ${invalid.length === 1 ? 'field' : 'fields'} before submitting.`, 'error');
      return;
    }

    const { elements } = this.form;
    const payload = {
      name: elements.name.value.trim(),
      email: elements.email.value.trim(),
      courseId: Number(elements.course.value),
      experience: elements.experience.value,
      weeklyHours: Number(elements.weeklyHours.value),
      createdAt: new Date().toISOString()
    };

    this.submitButton.disabled = true;
    this.setStatus('Sending your enrollment…', 'info');

    try {
      const saved = await this.enrollmentService.create(payload);
      this.saveLocalCopy(saved);
      this.onSuccess(saved);
    } catch (error) {
      this.setStatus(`${error.message} Your data is still in the form.`, 'error');
    } finally {
      this.submitButton.disabled = false;
    }
  }

  saveLocalCopy(saved) {
    try {
      const history = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
      history.push(saved);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // локальна копія необов'язкова
    }
  }

  onSuccess(saved) {
    const course = this.courses.find((item) => item.id === saved.courseId);
    this.form.reset();
    for (const control of this.controls) control.removeAttribute('aria-invalid');
    for (const error of this.form.querySelectorAll('.field__error')) error.textContent = '';
    this.renderSummary();
    this.setStatus('', 'info');

    renderState(this.confirmation.querySelector('[data-confirmation-body]'), {
      type: 'success',
      message: `Thank you, ${saved.name}! You are enrolled in ${course?.title ?? 'the course'} (request #${saved.id}). We sent the access link to ${saved.email}.`
    });
    this.confirmation.hidden = false;
    this.confirmation.focus();
  }
}
