import { estimateScope, scopeSummary, safeCampaign, emailDraft } from './model.js';
import { initMotion, themeReveal } from './motion.js';

/** @returns {any} */
const $ = selector => document.querySelector(selector);
/** @returns {any[]} */
const $$ = selector => Array.from(document.querySelectorAll(selector));
const config = JSON.parse($('#site-config').textContent);
const browser = /** @type {Window & {dataLayer?: any[], gtag?: Function, clarity?: any}} */ (window);
document.documentElement.classList.add('js');

const storage = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* Preferences remain usable in memory. */ } }
};
const themeButton = $('#theme-toggle');
function updateThemeLabel() {
  themeButton.setAttribute('aria-label', `Switch to ${document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'} theme`);
}
themeButton.addEventListener('click', () => themeReveal(themeButton, () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  storage.set('meet-theme', next);
  updateThemeLabel();
}));
updateThemeLabel();

// Disclosure navigation: collapsed links leave the tab order via display:none.
const menu = $('#navigation');
const menuButton = $('#menu-toggle');
function closeMenu() { menu.classList.remove('is-open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Open navigation'); }
menuButton.addEventListener('click', () => {
  const open = menu.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', `${open ? 'Close' : 'Open'} navigation`);
});
menu.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.classList.contains('is-open')) { closeMenu(); menuButton.focus(); } });
document.addEventListener('click', event => { if (!(event.target instanceof Element) || !event.target.closest('.site-header')) closeMenu(); });
matchMedia('(min-width:601px)').addEventListener('change', closeMenu);

// Capture campaign codes, then remove queries before any optional third-party script.
const params = new URLSearchParams(location.search);
let campaign = safeCampaign(params);
const requestedService = params.get('service');
// Keep real anchor destinations for copied links, new tabs and no-script visitors.
// On arrival let the browser position the fragment before cleaning the address.
if (location.search) history.replaceState(history.state, '', location.pathname + location.hash);
// Smooth scrolling needs real section heights, especially on narrow screens
// where the portfolio is much taller than its deferred layout estimate.
function prepareSectionNavigation() {
  $('#main').classList.add('section-navigation');
}
if (location.hash) prepareSectionNavigation();
function cleanSectionAddress() {
  if (location.hash && document.getElementById(location.hash.slice(1))) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }
}
if (document.readyState === 'complete') cleanSectionAddress();
else window.addEventListener('load', cleanSectionAddress, { once: true });
window.addEventListener('hashchange', cleanSectionAddress);

function visitSection(section, focusTarget = section) {
  // Separate entries preserve Back/Forward scroll restoration without showing a hash.
  prepareSectionNavigation();
  history.pushState(null, '', location.pathname + location.search);
  if (!focusTarget.hasAttribute('tabindex') && focusTarget.tabIndex < 0) {
    focusTarget.tabIndex = -1;
    focusTarget.addEventListener('blur', () => focusTarget.removeAttribute('tabindex'), { once: true });
  }
  focusTarget.focus({ preventScroll: true });
  section.scrollIntoView({ block: 'start' });
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element && event.target.closest('a[href]');
  if (!(link instanceof HTMLAnchorElement) || link.target || link.hasAttribute('download') || !link.hash) return;
  if (link.origin !== location.origin || link.pathname !== location.pathname || link.search !== location.search) return;
  const section = document.getElementById(link.hash.slice(1));
  if (!section) return;
  event.preventDefault();
  visitSection(section);
});

let consent = storage.get('meet-analytics');
const privacySignal = navigator.doNotTrack === '1' || /** @type {any} */(navigator).globalPrivacyControl === true;
if (privacySignal) consent = 'deny';
const analyticsConfigured = Object.values(config.analytics).some(Boolean);
const consentBanner = $('#consent-banner');
const eventNames = new Set(['consultation_click', 'contact_form_start', 'email_click', 'enquiry_draft_click', 'enquiry_copy', 'generate_lead', 'whatsapp_click', 'portfolio_view', 'project_estimate_complete', 'resume_download', 'external_project_click']);
let analyticsLoaded = false;

function loadScript(src) { const script = document.createElement('script'); script.src = src; script.async = true; document.head.append(script); }
function loadAnalytics() {
  if (analyticsLoaded || consent !== 'allow' || !analyticsConfigured || privacySignal) return;
  analyticsLoaded = true;
  browser.dataLayer = browser.dataLayer || [];
  // Load only campaign codes stored after consent. Never persist enquiry data.
  try {
    if (!Object.keys(campaign).length) campaign = safeCampaign(new URLSearchParams(JSON.parse(sessionStorage.getItem('meet-campaign') || '{}')));
    sessionStorage.setItem('meet-campaign', JSON.stringify(campaign));
  } catch { /* Storage may be unavailable. */ }
  const pageLocation = location.origin + location.pathname;
  // Keep acquisition sources without forwarding referring paths or query strings.
  let referrer = '';
  try {
    const source = new URL(document.referrer);
    if (['https:', 'http:'].includes(source.protocol)) referrer = source.origin + '/';
  } catch { /* Direct visit */ }
  const attribution = {
    ...(campaign.utm_source && { campaign_source: campaign.utm_source }),
    ...(campaign.utm_medium && { campaign_medium: campaign.utm_medium }),
    ...(campaign.utm_campaign && { campaign_name: campaign.utm_campaign })
  };
  if (config.analytics.ga4) {
    browser.gtag = function () { browser.dataLayer.push(arguments); };
    browser.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    browser.gtag('js', new Date());
    browser.gtag('config', config.analytics.ga4, { send_page_view: false, page_location: pageLocation, page_referrer: referrer, ...attribution, allow_google_signals: false, allow_ad_personalization_signals: false });
    browser.gtag('event', 'page_view', { page_location: pageLocation, page_referrer: referrer, ...attribution });
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(config.analytics.ga4)}`);
  }
  if (config.analytics.gtm) {
    browser.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js', page_location: pageLocation, page_referrer: '' });
    loadScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(config.analytics.gtm)}`);
  }
  if (config.analytics.clarity) {
    browser.clarity = browser.clarity || function () { (browser.clarity.q = browser.clarity.q || []).push(arguments); };
    browser.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    loadScript(`https://www.clarity.ms/tag/${encodeURIComponent(config.analytics.clarity)}`);
  }
}
function track(name, id = '') {
  if (consent !== 'allow' || !eventNames.has(name) || privacySignal || !analyticsConfigured) return;
  const payload = { ...campaign };
  if (/^[a-z0-9-]{1,80}$/.test(id)) payload['content_id'] = id;
  if (browser.gtag) browser.gtag('event', name, payload);
  else if (config.analytics.gtm && browser.dataLayer) browser.dataLayer.push({ event: name, ...payload });
}
function setConsent(value) {
  consent = value;
  storage.set('meet-analytics', value);
  if (consentBanner) consentBanner.hidden = true;
  if (value === 'allow') loadAnalytics();
  else {
    try { sessionStorage.removeItem('meet-campaign'); } catch { /* No persistence available. */ }
    if (analyticsLoaded) location.reload();
  }
}
if (consentBanner) {
  consentBanner.hidden = Boolean(consent) || privacySignal;
  $('#accept-analytics').addEventListener('click', () => setConsent('allow'));
  $('#reject-analytics').addEventListener('click', () => setConsent('deny'));
  $('#privacy-settings')?.addEventListener('click', () => { consentBanner.hidden = false; $('#reject-analytics').focus(); });
}
loadAnalytics();
document.addEventListener('click', event => {
  const link = event.target instanceof Element ? /** @type {HTMLElement} */ (event.target.closest('[data-track], a[href^="mailto:"]')) : null;
  if (!link) return;
  // Never pass mailto URLs or draft contents into Analytics.
  if (link.id === 'email-fallback') track('enquiry_draft_click');
  else if (link.dataset.track) track(link.dataset.track, link.dataset.projectId || '');
  else track('email_click');
});

// Original perspective portrait, updated only while the pointer moves. No permanent render loop.
const portrait = $('#hero-photo-card');
if (portrait) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)');
  let frame = 0;
  portrait.addEventListener('pointermove', event => {
    if (!finePointer.matches || reducedMotion.matches || navigator.hardwareConcurrency < 4 || document.documentElement.dataset.motion === 'paused') return;
    const bounds = portrait.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { portrait.style.transform = `rotateX(${-y * 9}deg) rotateY(${x * 9}deg)`; });
  });
  function resetTilt() { cancelAnimationFrame(frame); portrait.style.transform = ''; }
  portrait.addEventListener('pointerleave', resetTilt);
  reducedMotion.addEventListener('change', resetTilt);
  document.addEventListener('visibilitychange', resetTilt);
  document.addEventListener('portfolio:motionchange', resetTilt);
  $('#photo-hud-toggle').addEventListener('click', () => {
    const panel = $('#photo-hud-panel'); panel.hidden = !panel.hidden;
    $('#photo-hud-toggle').setAttribute('aria-expanded', String(!panel.hidden));
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') { $('#photo-hud-panel').hidden = true; $('#photo-hud-toggle').setAttribute('aria-expanded', 'false'); } });
}

// Filter cards already exist in HTML, so search engines and non-JS visitors see the whole inventory.
const projectCards = $$('[data-project]');
if (projectCards.length) {
  let category = 'all'; let showAll = false;
  const more = $('#show-projects');
  function renderProjects() {
    const matching = projectCards.filter(card => category === 'all' || card.dataset.category.split(' ').includes(category));
    projectCards.forEach(card => { card.hidden = !matching.includes(card) || (!showAll && matching.indexOf(card) >= 6); });
    $('#project-count').textContent = `${matching.length} ${matching.length === 1 ? 'project' : 'projects'} · ${Math.min(matching.length, showAll ? matching.length : 6)} shown`;
    more.hidden = showAll || matching.length <= 6;
    more.textContent = `Show all ${matching.length} projects`;
    document.dispatchEvent(new CustomEvent('portfolio:contentchange', { detail: { container: $('.portfolio-grid'), kind: 'cards' } }));
  }
  $$('[data-filter]').forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter; showAll = false;
    $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    renderProjects();
  }));
  more.addEventListener('click', () => {
    showAll = true; renderProjects();
    const card = projectCards.filter(card => !card.hidden)[6];
    if (card) card.querySelector('button:not([hidden]), a')?.focus({ preventScroll: true });
  });
  renderProjects();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) { track('portfolio_view'); observer.disconnect(); }
    }, { threshold: 0.1 });
    observer.observe($('#work'));
  }
}

// Reusable progressive form steps; hidden steps preserve their values.
function wizard(form, selector, previous, next, progress, submit = null) {
  const steps = Array.from(form.querySelectorAll(selector));
  let step = 0;
  function render(focus = false) {
    steps.forEach((fieldset, index) => { fieldset.hidden = index !== step; });
    previous.hidden = step === 0;
    next.hidden = step === steps.length - 1 && Boolean(submit);
    if (submit) submit.hidden = step !== steps.length - 1;
    progress.textContent = `Step ${step + 1} of ${steps.length}`;
    if (form.id === 'estimate-form') {
      $('#estimate-bar').style.width = `${(step + 1) / steps.length * 100}%`;
      next.textContent = step === steps.length - 1 ? 'Finish & enquire' : 'Continue';
    }
    if (focus) {
      const legend = steps[step].querySelector('legend');
      legend.tabIndex = -1; legend.focus({ preventScroll: true });
      steps[step].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'paused' ? 'instant' : 'smooth', block: 'nearest' });
      document.dispatchEvent(new CustomEvent('portfolio:contentchange', { detail: { container: steps[step], kind: 'step' } }));
    }
  }
  function validCurrent() {
    for (const input of steps[step].querySelectorAll('input,select,textarea')) {
      if (!input.reportValidity()) return false;
    }
    return true;
  }
  next.addEventListener('click', () => {
    if (!validCurrent()) return;
    if (step < steps.length - 1) { step++; render(true); }
    else form.dispatchEvent(new CustomEvent('wizardcomplete'));
  });
  previous.addEventListener('click', () => { step = Math.max(0, step - 1); render(true); });
  form.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.tagName === 'INPUT' && event.target.type !== 'checkbox' && event.target.type !== 'radio' && step < steps.length - 1) { event.preventDefault(); next.click(); }
  });
  render();
  return {
    reset() { step = 0; render(); },
    revealInvalid() {
      const index = steps.findIndex(fieldset => Array.from(fieldset.querySelectorAll('input,select,textarea')).some(input => !input.checkValidity()));
      if (index !== -1) { step = index; render(true); return validCurrent(); }
      return true;
    },
    last() { return step === steps.length - 1; }
  };
}

const estimator = $('#estimate-form');
let currentScope = null;
let scopeTransferred = false;
if (estimator) {
  const estimateWizard = wizard(estimator, '[data-estimate-step]', $('#estimate-back'), $('#estimate-next'), $('#estimate-progress'));
  function updateEstimate() {
    const values = new FormData(estimator);
    currentScope = { platform: String(values.get('platform') || ''), complexity: String(values.get('complexity') || ''), features: values.getAll('features').map(String), timeline: String(values.get('timeline') || ''), currency: String(values.get('currency') || 'USD'), budget: String(values.get('budget') || '') };
    const summary = $('#scope-summary'); summary.replaceChildren();
    for (const [label, value] of [['Platform',currentScope.platform],['Scope',currentScope.complexity],['Features',currentScope.features.join(', ') || 'To discuss'],['Timeline',currentScope.timeline],['Currency',currentScope.currency]]) {
      const dt = document.createElement('dt'); const dd = document.createElement('dd');
      dt.textContent = label; dd.textContent = value; summary.append(dt, dd);
    }
    $('#estimate-price').textContent = estimateScope(currentScope, config.pricing).label;
  }
  function transferScope() {
    updateEstimate();
    const contactName = estimator.elements.contactName.value.trim();
    const contactEmail = estimator.elements.contactEmail.value.trim();
    if (contactName) $('#contact-form [name=name]').value = contactName;
    if (contactEmail) $('#contact-form [name=email]').value = contactEmail;
    $('#enquiry-scope').value = scopeSummary(currentScope);
    $('#contact-form [name=timeline]').value = currentScope.timeline;
    $('#contact-form [name=budget]').value = currentScope.budget ? `${currentScope.budget} ${currentScope.currency}` : '';
    if (currentScope.features.includes('AI integration')) $('#contact-form [name=service]').value = 'ai-app-development';
    else if (currentScope.platform === 'iOS') $('#contact-form [name=service]').value = 'ios-app-development';
    else if (['Android','iOS & Android','Multiple Platforms'].includes(currentScope.platform)) $('#contact-form [name=service]').value = 'flutter-app-development';
    if (!scopeTransferred) track('project_estimate_complete');
    scopeTransferred = true;
  }
  estimator.addEventListener('input', updateEstimate);
  estimator.addEventListener('change', updateEstimate);
  estimator.addEventListener('submit', event => event.preventDefault());
  estimator.addEventListener('wizardcomplete', () => { transferScope(); visitSection($('#contact'), $('#contact-form input[name=name]')); });
  $('#estimate-quote').addEventListener('click', event => {
    if (!estimateWizard.revealInvalid()) { event.preventDefault(); return; }
    transferScope();
  });
  $('#estimate-reset').addEventListener('click', () => {
    estimator.reset(); estimateWizard.reset(); updateEstimate();
    if (scopeTransferred) { $('#enquiry-scope').value = ''; $('#contact-form [name=timeline]').value = ''; $('#contact-form [name=budget]').value = ''; }
    scopeTransferred = false;
  });
  updateEstimate();
}

const contact = $('#contact-form');
if (contact) {
  // Native validation is handled per visible step; submission still validates every field.
  contact.noValidate = true;
  const contactWizard = wizard(contact, '[data-contact-step]', $('#contact-back'), $('#contact-next'), $('#contact-progress'), $('#contact-submit'));
  const selected = Array.from(contact.elements.service.options).find(option => option.value === requestedService);
  if (selected) {
    contact.elements.service.value = selected.value;
    if (selected.dataset.type) contact.elements.projectType.value = selected.dataset.type;
  }
  let started = false; let submitting = false; let draft = '';
  let openedAt = Date.now();
  contact.addEventListener('input', () => { if (!started) { started = true; track('contact_form_start'); } });
  $$('[data-engagement]').forEach(link => link.addEventListener('click', () => { $('#enquiry-scope').value = `Engagement: ${link.dataset.engagement}`; }));
  $('#copy-enquiry').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(decodeURIComponent(draft.split('&body=')[1] || ''));
      track('enquiry_copy');
      $('#contact-status').textContent = 'Enquiry copied. Paste it into an email to ' + config.email + ' and send it when ready.';
    } catch { $('#contact-status').textContent = 'Clipboard access is unavailable. Use the email draft link or select and copy your form details.'; }
  });
  contact.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting) return;
    if (!contactWizard.last()) { $('#contact-next').click(); return; }
    if (!contactWizard.revealInvalid()) return;
    const status = $('#contact-status'); status.classList.remove('form-error');
    const formData = new FormData(contact);
    const data = Object.fromEntries(formData);
    data.service = formData.getAll('service').map(String).join(', ');
    if (data.website || Date.now() - openedAt < 2000) { status.textContent = 'Please review your details and try again in a moment.'; return; }
    // Ensure required text is meaningful without changing legitimate Unicode names.
    if (!String(data.name).trim() || !String(data.country).trim() || String(data.description).trim().length < 20) { status.textContent = 'Add your name, country and a project description of at least 20 characters.'; status.classList.add('form-error'); return; }
    draft = emailDraft(config.email, data);
    $('#email-fallback').href = draft;
    if (!config.form.endpoint) {
      status.textContent = 'Your email draft is ready. Open it below, review the details and press Send in your email app. No enquiry has been submitted by this website.';
      $('#email-fallback').hidden = false; $('#copy-enquiry').hidden = false;
      $('#email-fallback').focus();
      // An email draft is not a generated lead. Track only a provider-confirmed submission.
      return;
    }
    submitting = true; $('#contact-submit').disabled = true; contact.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your enquiry…';
    const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(), config.form.timeoutMs);
    try {
      const response = await fetch(config.form.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ ...data, consent: true, _subject: 'Portfolio project enquiry' }), signal: controller.signal, credentials: 'omit', referrerPolicy: 'origin' });
      if (!response.ok || response.redirected) throw new Error('provider');
      // A challenge or error page must never count as an accepted enquiry.
      if (response.status !== 204) {
        const result = await response.json();
        if (result?.ok !== true || result.errors?.length || result.error) throw new Error('provider');
      }
      status.textContent = 'Your enquiry was accepted by the form service. Thank you — Meet will review your project details and respond by email.';
      track('generate_lead', contact.elements.service.selectedOptions.length === 1 ? contact.elements.service.value : 'multiple'); contact.reset(); contactWizard.reset(); draft = ''; $('#email-fallback').removeAttribute('href'); started = false; openedAt = Date.now();
      $('#email-fallback').hidden = true; $('#copy-enquiry').hidden = true;
    } catch (error) {
      status.textContent = error.name === 'AbortError' ? 'The service took too long to respond. Delivery is unconfirmed. Your details are still here; use the email draft below or try again.' : 'The service could not confirm your enquiry. Your details are still here. Try again, or use the email draft below.';
      status.classList.add('form-error'); $('#email-fallback').hidden = false; $('#copy-enquiry').hidden = false;
    } finally {
      clearTimeout(timeout); submitting = false; $('#contact-submit').disabled = false; contact.removeAttribute('aria-busy');
    }
  });
}

// The inert templates keep screenshot requests out of the initial page load.
const projectDialog = $('#project-dialog');
if (projectDialog?.showModal) {
  const detail = projectDialog.querySelector('.app-detail');
  for (const card of projectCards) {
    const trigger = card.querySelector('.project-open');
    trigger.hidden = false;
    trigger.addEventListener('click', () => {
      detail.replaceChildren(card.querySelector('template').content.cloneNode(true));
      detail.querySelector('h3').id = 'project-title';
      detail.querySelector('.app-description').id = 'project-summary';
      projectDialog.showModal();
      projectDialog.scrollTop = 0;
      const screens = detail.querySelector('.app-screens');
      const controls = detail.querySelector('.screen-controls');
      if (!controls) return;
      const count = screens.children.length;
      const position = () => Math.round(screens.scrollLeft / screens.clientWidth);
      screens.addEventListener('scroll', () => {
        controls.querySelector('span').textContent = `${position() + 1} / ${count}`;
      }, { passive: true });
      controls.addEventListener('click', event => {
        const action = event.target.closest('[data-move]');
        if (!action) return;
        const next = (position() + Number(action.dataset.move) + count) % count;
        screens.scrollTo({ left: next * screens.clientWidth });
      });
    });
  }
  projectDialog.querySelector('.app-bar button').addEventListener('click', () => projectDialog.close());
  projectDialog.addEventListener('click', event => {
    if (event.target === projectDialog) projectDialog.close();
  });
}

// Native dialog provides focus containment, Escape dismissal and focus restoration.
const certificateDialog = $('#certificate-dialog');
if (certificateDialog) {
  $('#certificate-preview').addEventListener('click', () => certificateDialog.showModal());
  $('[data-close-dialog]').addEventListener('click', () => certificateDialog.close());
  certificateDialog.addEventListener('click', event => { if (event.target === certificateDialog) { const r = certificateDialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) certificateDialog.close(); } });
}

if ($('#share-article')) $('#share-article').addEventListener('click', async () => {
  const url = $('link[rel=canonical]').href;
  try {
    if (navigator.share) await navigator.share({ title: document.title, url });
    else { await navigator.clipboard.writeText(url); $('#share-status').textContent = 'Article link copied.'; }
  } catch (error) { if (error.name !== 'AbortError') $('#share-status').textContent = 'Sharing is unavailable. Copy the address from your browser.'; }
});

initMotion();
