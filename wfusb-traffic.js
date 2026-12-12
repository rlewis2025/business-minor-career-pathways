/*
 * WFUSB Website Traffic Tracker, v1.0
 * Privacy: no names, emails, form input, search terms, or full external URLs.
 * Disabled until MEASUREMENT_ID is set to a valid Google Analytics 4 web stream ID.
 * Section views represent navigation within single-page Career Pathways sites.
 */
(function () {
  'use strict';
  var MEASUREMENT_ID = 'G-JVF815Q7HQ'; // GitHub Sites Analytics GA4 web stream.
  var SITE_ID = 'business-minor-career-pathways';
  var SITE_NAME = 'Business Minor Pathways';
  if (!/^G-[A-Z0-9]{6,}$/i.test(MEASUREMENT_ID)) return;
  if (window.__wfusbTrafficTrackerInitialized) return;
  window.__wfusbTrafficTrackerInitialized = true;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function () { window.dataLayer.push(arguments); };
  }
  window.gtag('js', new Date());
  window.gtag('config', MEASUREMENT_ID, { send_page_view: false });

  var script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
  document.head.appendChild(script);

  function safe(value) {
    return String(value || '').trim().replace(/[^a-zA-Z0-9_:-]/g, '_').slice(0, 80);
  }
  function currentSection() {
    var hash = window.location.hash.slice(1);
    try { hash = decodeURIComponent(hash); } catch (err) { /* retain original */ }
    return safe(hash) || 'top';
  }
  function record(name, properties) {
    var data = { wfusb_site_id: SITE_ID, wfusb_site_name: SITE_NAME };
    Object.keys(properties || {}).forEach(function (key) { data[key] = properties[key]; });
    window.gtag('event', name, data);
  }

  // A real page load is counted only once; query strings are excluded for privacy.
  record('page_view', {
    page_title: document.title,
    page_location: window.location.origin + window.location.pathname,
    page_path: window.location.pathname
  });

  // Hash navigation is tracked separately, avoiding duplicate GA4 page-view counts.
  var previousSection = '';
  function sectionView() {
    var section = currentSection();
    if (section === previousSection) return;
    previousSection = section;
    record('wfusb_section_view', { wfusb_section: section });
  }
  sectionView();
  window.addEventListener('hashchange', sectionView);
  window.addEventListener('popstate', sectionView);

  // Track selected sections, outbound resource links, and pre-defined tool controls.
  // Never record form values or visitor-supplied text.
  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || typeof target.closest !== 'function') return;
    var link = target.closest('a[href]');
    if (link) {
      var href = link.getAttribute('href') || '';
      if (href.charAt(0) === '#') {
        record('wfusb_navigation_click', { wfusb_section: safe(href.slice(1)) || 'top' });
      } else if (/^https?:\/\//i.test(href)) {
        try {
          var url = new URL(href, window.location.href);
          if (url.hostname !== window.location.hostname) {
            record('wfusb_resource_click', { wfusb_destination_domain: safe(url.hostname), wfusb_section: currentSection() });
          }
        } catch (err) { /* ignore malformed destination */ }
      }
    }

    var control = target.closest('button,[role="tab"],[data-analytics-event]');
    if (!control) return;
    var className = typeof control.className === 'string' ? control.className : '';
    var component = control.getAttribute('data-analytics-event')
      || control.getAttribute('aria-controls')
      || control.id
      || className.split(/\s+/).filter(function (part) {
        return /tab|filter|accordion|role|skill|pathway|nav|selector|chip|tool|mode|step/i.test(part);
      })[0];
    if (!component) return;
    record('wfusb_tool_click', { wfusb_component: safe(component), wfusb_section: currentSection() });
  }, { passive: true });

  // Only the type of a drop-down control is recorded, never the selected value.
  document.addEventListener('change', function (event) {
    var node = event.target;
    if (!node || node.tagName !== 'SELECT') return;
    var name = node.id || node.getAttribute('data-analytics-event') || '';
    if (name) record('wfusb_tool_select', { wfusb_component: safe(name), wfusb_section: currentSection() });
  }, { passive: true });
})();
