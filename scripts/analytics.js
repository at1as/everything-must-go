// A production build may also be opened locally or mirrored elsewhere.
(() => {
  const { origin, measurementId } = document.currentScript.dataset;
  if (location.origin !== origin || document.getElementById("mall-google-tag")) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  // GA4 sends the page view on config. Moving through the mall stays on one page.
  window.gtag("config", measurementId, { page_title: document.title });

  const tag = document.createElement("script");
  tag.id = "mall-google-tag";
  tag.async = true;
  tag.referrerPolicy = "origin";
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(measurementId);
  document.head.append(tag);
})();
