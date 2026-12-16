/* =====================================================================
   Единое место для контактов.
   Меняйте адреса только здесь — они автоматически подставляются во все
   кнопки/ссылки с data-link и используются при отправке формы брифа.
   ===================================================================== */
const CONTACTS_CONFIG = {
  telegram: "https://t.me/demonikl99",
  max: "https://max.ru/u/f9LHodD0cOLbHFUhqofuxpNJR6zlEeJevtf0NrXVXFGbA2ztHAX9GQqJDGc"
};

/* =====================================================================
   Частный веб-мастер — скрипты
   1) Бургер-меню для мобильных
   2) Плавный скролл по внутренним ссылкам
   3) Галерея «Aura Nails» и запасные пути для скриншотов
   4) Единые контакты (data-link) и форма быстрого брифа
   ===================================================================== */

(function () {
  'use strict';

  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  var body = document.body;

  /* ---------- 1. Бургер-меню ---------- */
  function openMenu() {
    nav.classList.add('is-open');
    burger.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Закрыть меню');
    body.classList.add('no-scroll');
  }

  function closeMenu() {
    nav.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Открыть меню');
    body.classList.remove('no-scroll');
  }

  function toggleMenu() {
    if (nav.classList.contains('is-open')) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  if (burger && nav) {
    burger.addEventListener('click', toggleMenu);

    // Закрытие по Escape
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
      }
    });

    // Закрытие по клику вне меню (по затемнённой области)
    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) return;
      var clickedInsideNav = nav.contains(event.target);
      var clickedBurger = burger.contains(event.target);
      if (!clickedInsideNav && !clickedBurger) {
        closeMenu();
      }
    });

    // При ресайзе сбрасываем мобильное состояние, если экран стал широким
    window.addEventListener('resize', function () {
      if (window.innerWidth > 820) {
        closeMenu();
      }
    });
  }

  /* ---------- 2. Плавный скролл ---------- */
  var smoothLinks = document.querySelectorAll('a[href^="#"]');

  smoothLinks.forEach(function (link) {
    link.addEventListener('click', function (event) {
      var href = link.getAttribute('href');

      // Пропускаем заглушку "#" и пустые ссылки
      if (!href || href === '#') return;

      var targetId = href.slice(1);
      var target = document.getElementById(targetId);

      if (!target) return;

      event.preventDefault();

      var header = document.querySelector('.header');
      var headerHeight = header ? header.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

      window.scrollTo({
        top: top < 0 ? 0 : top,
        behavior: 'smooth'
      });

      // Закрываем меню после перехода (важно для мобильных)
      if (nav && nav.classList.contains('is-open')) {
        closeMenu();
      }
    });
  });

  /* ---------- 3. Галерея «Aura Nails»: переключение экранов ----------
     Мини-кнопки «1» / «2» лежат поверх превью и ВНЕ ссылки на сайт,
     поэтому клик по ним только меняет скриншот. Клик по самому фото
     или кнопке «Открыть сайт» открывает живой сайт в новой вкладке. */
  var galleries = document.querySelectorAll('[data-gallery]');

  galleries.forEach(function (gallery) {
    var frames = gallery.querySelectorAll('.preview__img');
    var dots = gallery.querySelectorAll('.preview__dot');
    if (!frames.length) return;

    var index = 0;

    function show(next) {
      index = (next + frames.length) % frames.length;

      frames.forEach(function (frame, i) {
        frame.classList.toggle('is-active', i === index);
      });

      dots.forEach(function (dot, i) {
        dot.classList.toggle('is-active', i === index);
      });
    }

    // Клик по мини-кнопкам «1» / «2» — только переключение кадра
    dots.forEach(function (dot) {
      dot.addEventListener('click', function (event) {
        event.preventDefault();
        event.stopPropagation();
        show(parseInt(dot.getAttribute('data-goto'), 10) - 1);
      });
    });

    show(0);
  });

  /* ---------- 4. Запасной путь для скриншотов ----------
     Если картинка не нашлась с расширением из разметки, по очереди
     пробуем другие: .png → .jpg → .webp → .jpeg. Так превью покажется,
     даже если файл сохранён в другом формате. */
  var IMG_EXTS = ['png', 'jpg', 'webp', 'jpeg'];

  document.querySelectorAll('.preview__img').forEach(function (img) {
    img.addEventListener('error', function onError() {
      var src = img.getAttribute('src') || '';
      var match = src.match(/^(.*)\.([a-z0-9]+)$/i);
      var current = match ? match[2].toLowerCase() : '';
      var pos = IMG_EXTS.indexOf(current);
      var next = pos > -1 ? IMG_EXTS[pos + 1] : null;

      if (match && next) {
        img.setAttribute('src', match[1] + '.' + next);
      } else {
        img.removeEventListener('error', onError);
      }
    });
  });

  /* ---------- 5. Единые контакты ----------
     Подставляем адреса из CONTACTS_CONFIG во все элементы с data-link. */
  document.querySelectorAll('[data-link="telegram"]').forEach(function (el) {
    el.setAttribute('href', CONTACTS_CONFIG.telegram);
  });

  document.querySelectorAll('[data-link="max"]').forEach(function (el) {
    el.setAttribute('href', CONTACTS_CONFIG.max);
  });

  /* ---------- 6. Мини-форма брифа: отправка заявки в мессенджер ----------
     Собираем аккуратный текст заявки из полей формы и отправляем его:
     • Telegram — открываем чат со ссылкой, в которую уже вставлен текст;
     • MAX — копируем текст в буфер, показываем уведомление и открываем чат. */
  var briefForm = document.getElementById('brief-form');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  // Показываем всплывающее уведомление
  function showToast(message, duration) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, duration || 4000);
  }

  // Открываем внешнюю ссылку в новой вкладке (с запасным вариантом)
  function openExternal(url) {
    var win = window.open(url, '_blank');
    if (win) {
      try { win.opener = null; } catch (e) {}
    } else {
      window.location.href = url;
    }
  }

  // Собираем текст заявки из полей формы
  function buildBriefMessage() {
    var nameField = briefForm.querySelector('[name="name"]');
    var typeField = briefForm.querySelector('[name="type"]');
    var messageField = briefForm.querySelector('[name="message"]');

    var name = (nameField && nameField.value ? nameField.value : '').trim() || 'не указано';
    var type = (typeField && typeField.value ? typeField.value : '').trim() || 'не указано';
    var task = (messageField && messageField.value ? messageField.value : '').trim() || 'не указано';

    return 'Здравствуйте! Меня зовут ' + name + '. Интересует: ' + type + '. Задача: ' + task + '.';
  }

  // Копируем текст заявки в буфер обмена
  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
  }

  if (briefForm) {
    var sendButtons = briefForm.querySelectorAll('[data-send]');

    sendButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var message = buildBriefMessage();
        var channel = button.getAttribute('data-send');

        if (channel === 'telegram') {
          openExternal(CONTACTS_CONFIG.telegram + '?text=' + encodeURIComponent(message));
          return;
        }

        if (channel === 'max') {
          copyToClipboard(message);
          showToast('Текст заявки скопирован — просто вставьте его в чат MAX', 4000);
          setTimeout(function () {
            openExternal(CONTACTS_CONFIG.max);
          }, 1000);
        }
      });
    });
  }
})();
