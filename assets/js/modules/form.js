// Formulario de contacto: validación en el cliente.
// shortcut: abre WhatsApp con el mensaje escrito; usar un backend si se quiere guardar las consultas.
export function initForm(form) {
  if (!form) return;
  const status = form.querySelector('.form__status');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    form.querySelectorAll('[required]').forEach((field) => {
      const ok = field.checkValidity() && field.value.trim() !== '';
      field.closest('.field').classList.toggle('is-invalid', !ok);
      if (!ok) valid = false;
    });

    status.classList.toggle('is-error', !valid);
    if (!valid) {
      status.textContent = 'Por favor completa todos los campos correctamente.';
      return;
    }
    const { name, service, message } = Object.fromEntries(new FormData(form));
    const text = `Hola, KIPUGIA. Soy ${name.trim()}. Me interesa ${service}. ${message.trim()}`;
    window.open(`https://wa.me/${form.dataset.phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    status.textContent = 'Se abrió WhatsApp con tu mensaje: falta que lo envíes.';
    form.reset();
  });

  form.addEventListener('input', (e) => e.target.closest('.field')?.classList.remove('is-invalid'));
}
