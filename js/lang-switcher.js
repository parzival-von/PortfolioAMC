// Selector de idioma compartido por todas las páginas (botones .lang-option del header).
// - Guarda el idioma elegido en localStorage ('i18nextLng', la misma clave que usa
//   i18next-browser-languagedetector) para recordarlo entre páginas y visitas.
// - Marca el botón activo y actualiza <html lang>.
(function () {
  var SUPPORTED = ['es', 'en', 'ca'];
  var STORAGE_KEY = 'i18nextLng';

  function normalize(lng) {
    var short = (lng || '').slice(0, 2).toLowerCase();
    return SUPPORTED.indexOf(short) > -1 ? short : 'es';
  }

  function currentLang() {
    if (window.i18next && i18next.isInitialized) {
      return normalize(i18next.resolvedLanguage || i18next.language);
    }
    return normalize(localStorage.getItem(STORAGE_KEY));
  }

  function syncLangSwitcher() {
    var lang = currentLang();
    document.documentElement.lang = lang;
    document.querySelectorAll('.lang-option').forEach(function (btn) {
      var active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.lang-option');
    if (!btn) return;
    var lang = normalize(btn.getAttribute('data-lang'));
    localStorage.setItem(STORAGE_KEY, lang);
    if (window.i18next && i18next.isInitialized) {
      i18next.changeLanguage(lang);
    } else {
      location.reload();
    }
  });

  window.syncLangSwitcher = syncLangSwitcher;

  if (window.i18next) {
    i18next.on('initialized', syncLangSwitcher);
    i18next.on('languageChanged', syncLangSwitcher);
  }
  syncLangSwitcher();
})();
