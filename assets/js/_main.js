/* ==========================================================================
   Site scripts (bundled into main.min.js with `npm run build:js`)
   ========================================================================== */

/*jslint es6 */
'use strict';

/* Wide layout: page links in the header, profile in a sidebar.
   Keep in sync with $large in _sass/_themes.scss (925px, converted to em by the breakpoint mixin). */
const wideLayout = window.matchMedia("(min-width: 57.8125em)");

function onLayoutChange(handler) {
  if (wideLayout.addEventListener) {
    wideLayout.addEventListener("change", handler);
  } else {
    wideLayout.addListener(handler); // Safari < 14
  }
}

/* --------------------------------------------------------------------------
   Theme: dark by default, light if the visitor chose it (stored in localStorage).
   The stored preference is applied before first paint by an inline script in
   _includes/head.html; this keeps the toggle in sync and handles clicks.
   -------------------------------------------------------------------------- */

function getStoredTheme() {
  try {
    return localStorage.getItem("theme");
  } catch (e) {
    return null;
  }
}

function setTheme(theme) {
  const useTheme = theme || getStoredTheme() || "dark";
  const label = useTheme === "light" ? "Switch to dark theme" : "Switch to light theme";

  if (useTheme === "light") {
    $("html").removeAttr("data-theme");
    $("#theme-icon").removeClass("fa-moon").addClass("fa-sun");
  } else {
    $("html").attr("data-theme", "dark");
    $("#theme-icon").removeClass("fa-sun").addClass("fa-moon");
  }
  $("#theme-toggle").attr({"aria-label": label, "title": label});
}

function toggleTheme() {
  const newTheme = $("html").attr("data-theme") === "dark" ? "light" : "dark";
  try {
    localStorage.setItem("theme", newTheme);
  } catch (e) {}
  setTheme(newTheme);
}

/* --------------------------------------------------------------------------
   Main menu: on narrow screens the page links sit behind a "Menu" button
   (disclosure pattern; markup in _includes/masthead.html).
   -------------------------------------------------------------------------- */

function initMenu() {
  const $nav = $("#site-nav");
  const $button = $nav.find(".site-nav__toggle");

  function setOpen(open) {
    $nav.toggleClass("is-open", open);
    $button.attr("aria-expanded", open ? "true" : "false");
  }

  $button.on("click", function () {
    setOpen(!$nav.hasClass("is-open"));
  });

  // Escape closes the menu and returns focus to the button. Listen on the document:
  // Safari does not focus a button on click, so focus may still be on the page.
  $(document).on("keydown", function (e) {
    if (e.key === "Escape" && $nav.hasClass("is-open")) {
      setOpen(false);
      $button.trigger("focus");
    }
  });

  // Close when the visitor clicks or tabs to something outside the menu
  $(document).on("click", function (e) {
    if ($nav.hasClass("is-open") && !$nav[0].contains(e.target)) {
      setOpen(false);
    }
  });
  $nav.on("focusout", function (e) {
    if (e.relatedTarget && !$nav[0].contains(e.relatedTarget)) {
      setOpen(false);
    }
  });

  // The wide layout shows the links inline: reset the state so it matches on return
  onLayoutChange(function () {
    setOpen(false);
  });
}

/* --------------------------------------------------------------------------
   "Contact & links" in the profile: collapsed behind a button on narrow screens,
   always shown in the sidebar on wide screens (CSS handles both via .is-open).
   -------------------------------------------------------------------------- */

function initProfileLinks() {
  const $wrapper = $(".author__urls-wrapper");
  const $button = $wrapper.find("button");

  $button.on("click", function () {
    const open = $button.attr("aria-expanded") !== "true";
    $button.attr("aria-expanded", open ? "true" : "false");
    $wrapper.toggleClass("is-open", open);
  });

  $(document).on("keydown", function (e) {
    if (e.key === "Escape" && $wrapper.hasClass("is-open") && !wideLayout.matches) {
      $button.attr("aria-expanded", "false").trigger("focus");
      $wrapper.removeClass("is-open");
    }
  });
}

/* --------------------------------------------------------------------------
   Page ready
   -------------------------------------------------------------------------- */

$(document).ready(function () {
  setTheme();
  $("#theme-toggle").on("click", toggleTheme);

  initMenu();
  initProfileLinks();
});
