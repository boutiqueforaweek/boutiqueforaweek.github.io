function loadSubscriptionForm() {
  window.REQUIRED_CODE_ERROR_MESSAGE = 'Please choose a country code';
  window.LOCALE = 'en';
  window.EMAIL_INVALID_MESSAGE = window.SMS_INVALID_MESSAGE = "The information provided is invalid. Please review the field format and try again.";
  window.REQUIRED_ERROR_MESSAGE = "This field cannot be left blank. ";
  window.GENERIC_INVALID_MESSAGE = "The information provided is invalid. Please review the field format and try again.";
  window.translation = { common: { selectedList: '{quantity} list selected', selectedLists: '{quantity} lists selected' } };

  var sibCss = document.createElement('link');
  sibCss.rel = 'stylesheet';
  sibCss.href = 'https://sibforms.com/forms/end-form/build/sib-styles.css';
  document.head.appendChild(sibCss);

  var sibJs = document.createElement('script');
  sibJs.src = 'https://sibforms.com/forms/end-form/build/main.js';
  sibJs.defer = true;
  document.body.appendChild(sibJs);

  var turnstile = document.createElement('script');
  turnstile.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
  turnstile.async = true;
  turnstile.defer = true;
  document.body.appendChild(turnstile);
}
