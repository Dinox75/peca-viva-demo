'use strict';
(() => {
  const form = document.getElementById('pv-quote-form');
  if (!form) return;
  const name = document.getElementById('pv-quote-name');
  const phone = document.getElementById('pv-quote-phone');
  const description = document.getElementById('pv-quote-description');
  const feedback = document.getElementById('pv-quote-status');
  const submit = document.getElementById('pv-quote-submit');

  function resetFeedback() {
    name.setCustomValidity('');
    phone.setCustomValidity('');
    description.setCustomValidity('');
    feedback.textContent = '';
  }
  form.addEventListener('input', resetFeedback);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = phone.value.trim();
    const digits = input.replace(/\D/g, '');
    const local = (input.startsWith('+55') || digits.length > 11) && digits.startsWith('55') ? digits.slice(2) : digits;
    name.setCustomValidity(name.value.trim() ? '' : 'Preencha seu nome.');
    const numberOK = /^\+?[\d ().-]+$/.test(input) && /^[1-9]\d(?:9\d{8}|[2-5]\d{7})$/.test(local);
    phone.setCustomValidity(numberOK ? '' : 'Digite um número de WhatsApp com DDD, como (35) 90000-0000.');
    description.setCustomValidity(description.value.trim() ? '' : 'Descreva brevemente a peça.');
    if (!form.reportValidity()) return;
    form.reset();
    feedback.textContent = 'Simulação concluída. Nenhum pedido foi enviado.';
  });
  submit.disabled = false;
})();
