document.addEventListener('DOMContentLoaded', () => {
  initRevealAnimations();
  initDentEstimator();
  initBeforeAfterSlider();
});

/* Плавное появление блоков при скролле */
function initRevealAnimations() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  if (!('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

/* Интерактивный калькулятор оценки вмятины */
function initDentEstimator() {
  const priceEl = document.getElementById('calc-price');
  const timeEl = document.getElementById('calc-time');
  const noteEl = document.getElementById('calc-note');
  const tgBtn = document.getElementById('tg-estimate-btn');
  const waBtn = document.getElementById('wa-estimate-btn');
  const groups = document.querySelectorAll('.chips[data-group]');

  if (!priceEl || !timeEl || !tgBtn) return;

  const state = {
    part: { value: 'Дверь', price: 0, time: 0 },
    size: { value: 'До 3 см — парковочная', price: 1500, time: 30 },
    paint: { value: 'ЛКП целое', price: 0, time: 0 }
  };

  function formatPrice(num) {
    return 'от ' + num.toLocaleString('ru-RU') + ' ₽';
  }

  function formatTime(minutes) {
    if (minutes >= 90) {
      const hours = (minutes / 60).toFixed(1).replace('.0', '').replace('.', ',');
      return 'от ' + hours + ' часов';
    }
    return 'от ' + minutes + ' минут';
  }

  function buildNote() {
    if (state.size.value.includes('Сложная')) {
      return 'Потребуется точная работа на ребре или доступ с внутренней стороны. Заводская краска сохраняется.';
    }
    if (state.paint.value === 'Есть царапины') {
      return 'После выправления металла сделаем локальную полировку, чтобы максимально убрать след касания.';
    }
    return 'Локальное выправление без разбора и покраски. Заводское покрытие остаётся нетронутым.';
  }

  function updateUI() {
    const totalPrice = state.part.price + state.size.price + state.paint.price;
    const totalTime = state.part.time + state.size.time + state.paint.time;

    priceEl.textContent = formatPrice(totalPrice);
    timeEl.textContent = formatTime(totalTime);
    if (noteEl) noteEl.textContent = buildNote();

    const message = [
      'Здравствуйте! Хочу оценить вмятину по фото (Pdr Хаб):',
      '• Элемент: ' + state.part.value,
      '• Размер/сложность: ' + state.size.value,
      '• Краска: ' + state.paint.value,
      '• Ориентир на сайте: ' + formatPrice(totalPrice) + ', ' + formatTime(totalTime),
      '',
      'Прикрепляю 2–3 фото вмятины под разными углами.'
    ].join('\n');

    const encoded = encodeURIComponent(message);
    tgBtn.href = 'https://t.me/+79230463128?text=' + encoded;
    if (waBtn) {
      waBtn.href = 'https://wa.me/79230463128?text=' + encoded;
    }
  }

  groups.forEach((group) => {
    const groupName = group.dataset.group;
    group.addEventListener('click', (event) => {
      const chip = event.target.closest('.chip');
      if (!chip) return;

      group.querySelectorAll('.chip').forEach((btn) => btn.classList.remove('is-active'));
      chip.classList.add('is-active');

      state[groupName] = {
        value: chip.dataset.value,
        price: Number(chip.dataset.price || 0),
        time: Number(chip.dataset.time || 0)
      };

      updateUI();
    });
  });

  updateUI();
}

/* Интерактивный слайдер До / После */
function initBeforeAfterSlider() {
  const slider = document.getElementById('compare-slider');
  const beforeLayer = document.getElementById('compare-before-layer');
  const divider = document.getElementById('compare-divider');

  if (!slider || !beforeLayer || !divider) return;

  let isDragging = false;
  let currentPercent = 50;

  function setPosition(percent) {
    currentPercent = Math.max(4, Math.min(96, percent));
    beforeLayer.style.clipPath = 'inset(0 ' + (100 - currentPercent) + '% 0 0)';
    divider.style.left = currentPercent + '%';
    divider.setAttribute('aria-valuenow', String(Math.round(currentPercent)));
  }

  function updateFromClientX(clientX) {
    const rect = slider.getBoundingClientRect();
    if (!rect.width) return;
    const x = clientX - rect.left;
    setPosition((x / rect.width) * 100);
  }

  slider.addEventListener('pointerdown', (e) => {
    isDragging = true;
    slider.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  });

  slider.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  });

  const stopDragging = (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (slider.hasPointerCapture(e.pointerId)) {
      slider.releasePointerCapture(e.pointerId);
    }
  };

  slider.addEventListener('pointerup', stopDragging);
  slider.addEventListener('pointercancel', stopDragging);

  divider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition(currentPercent - 5);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition(currentPercent + 5);
    }
  });

  setPosition(50);
}
