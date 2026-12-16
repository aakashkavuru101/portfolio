const language = document.querySelector('#lang');
const copy = document.querySelectorAll('[data-ja]');
for (const element of copy) element.dataset.en = element.textContent;

function setLanguage(locale) {
  document.documentElement.lang = locale;
  for (const element of copy) element.textContent = element.dataset[locale];
  language.lang = locale === 'ja' ? 'en' : 'ja';
  language.textContent = locale === 'ja' ? 'English' : '日本語';
}

setLanguage(navigator.language.startsWith('ja') ? 'ja' : 'en');
language.addEventListener('click', () => setLanguage(language.lang));

const dialog = document.querySelector('dialog');
document.querySelector('#show').addEventListener('click', () => dialog.showModal());
