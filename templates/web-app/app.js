const root = document.documentElement;
const themeToggle = document.getElementById('toggle-theme');
const form = document.getElementById('alert-form');
const serviceInput = document.getElementById('service-name');
const serviceError = document.getElementById('service-error');
const formStatus = document.getElementById('form-status');

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const isLight = root.dataset.theme === 'light';
    root.dataset.theme = isLight ? 'dark' : 'light';
    themeToggle.setAttribute('aria-pressed', String(!isLight));
    themeToggle.textContent = isLight ? 'Alternar para Swiss Clean' : 'Alternar para Craft Dark';
  });
}

if (form && serviceInput && serviceError && formStatus) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = serviceInput.value.trim();
    if (!value) {
      serviceInput.setAttribute('aria-invalid', 'true');
      serviceError.hidden = false;
      formStatus.textContent = '';
      serviceInput.focus();
      return;
    }
    serviceInput.removeAttribute('aria-invalid');
    serviceError.hidden = true;
    formStatus.textContent = `Alerta configurado para "${value}" (exemplo local).`;
  });

  form.addEventListener('reset', () => {
    serviceInput.removeAttribute('aria-invalid');
    serviceError.hidden = true;
    formStatus.textContent = '';
  });
}
