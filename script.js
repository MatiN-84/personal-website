/* ==========================================================================
   Matin — Standalone Vanilla JS
   No modules or build step required (works directly via double-click / file://)
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Sticky Navbar Scrolled State */
  var navbar = document.querySelector('.navbar');
  function updateNavbar() {
    if (!navbar) return;
    if (window.scrollY > 18) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  }
  updateNavbar();
  window.addEventListener('scroll', updateNavbar, { passive: true });

  /* 2. Accessible Mobile Drawer Menu */
  var menuToggle = document.getElementById('menu-toggle');
  var mobileDrawer = document.getElementById('mobile-nav-drawer');
  var iconMenu = document.getElementById('icon-menu');
  var iconClose = document.getElementById('icon-close');

  function setMenuOpen(open) {
    if (!menuToggle || !mobileDrawer || !navbar) return;
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute(
      'aria-label',
      open ? 'Close navigation menu' : 'Open navigation menu'
    );
    mobileDrawer.classList.toggle('open', open);
    navbar.classList.toggle('menu-open', open);
    if (iconMenu && iconClose) {
      iconMenu.style.display = open ? 'none' : 'block';
      iconClose.style.display = open ? 'block' : 'none';
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });
  }

  document.addEventListener('keydown', function (event) {
    if (
      event.key === 'Escape' &&
      menuToggle &&
      menuToggle.getAttribute('aria-expanded') === 'true'
    ) {
      setMenuOpen(false);
    }
  });

  /* 3. Smart Smooth Section Scrolling */
  function scrollToSection(href, event) {
    if (!href || href.charAt(0) !== '#') return;
    var behavior = prefersReducedMotion ? 'auto' : 'smooth';

    if (href === '#top') {
      if (event) event.preventDefault();
      window.scrollTo({ top: 0, behavior: behavior });
      return;
    }

    var target = document.querySelector(href);
    if (!target) return;
    if (event) event.preventDefault();

    var headerBar = navbar ? navbar.firstElementChild || navbar : null;
    var headerHeight = headerBar ? headerBar.getBoundingClientRect().height : 72;
    var availableHeight = window.innerHeight - headerHeight;
    var targetRect = target.getBoundingClientRect();
    var targetAbsoluteTop = targetRect.top + window.scrollY;
    var targetHeight = targetRect.height;

    var destination;
    if (targetHeight > 0 && targetHeight < availableHeight - 16) {
      var verticalOffset = Math.max(0, (availableHeight - targetHeight) / 2);
      destination = targetAbsoluteTop - headerHeight - verticalOffset;
    } else {
      var inner = target.querySelector('[data-section-content]');
      if (inner) {
        var innerTop = inner.getBoundingClientRect().top + window.scrollY;
        destination = innerTop - headerHeight - 28;
      } else {
        destination = targetAbsoluteTop - headerHeight + 12;
      }
    }

    var maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    var clamped = Math.max(0, Math.min(destination, maxScroll));
    window.scrollTo({ top: clamped, behavior: behavior });
  }

  var anchorLinks = document.querySelectorAll('a[href^="#"]');
  anchorLinks.forEach(function (link) {
    var href = link.getAttribute('href');
    if (href === '#main-content') return;
    link.addEventListener('click', function (event) {
      setMenuOpen(false);
      scrollToSection(href, event);
    });
  });

  /* 4. Scroll Reveal (IntersectionObserver) */
  var revealElements = document.querySelectorAll('.reveal-wrap');
  var chartWrap = document.getElementById('growth-chart-wrap');

  if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
    revealElements.forEach(function (el) {
      el.classList.add('is-visible');
    });
    if (chartWrap) chartWrap.classList.add('is-drawn');
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });

    if (chartWrap) {
      var chartObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              chartWrap.classList.add('is-drawn');
              chartObserver.unobserve(chartWrap);
            }
          });
        },
        { threshold: 0.28, rootMargin: '0px 0px -30px 0px' }
      );
      chartObserver.observe(chartWrap);
    }
  }

  /* 5. Desktop 3D Pointer Tilt on Hero Mockup */
  var mockupStage = document.getElementById('mockup-stage');
  var mockupTilt = document.getElementById('mockup-tilt');

  if (
    !prefersReducedMotion &&
    mockupStage &&
    mockupTilt &&
    window.matchMedia &&
    window.matchMedia('(pointer: fine)').matches
  ) {
    var maxTilt = 5.5;
    var rafId = 0;
    var curX = 0;
    var curY = 0;
    var desX = 0;
    var desY = 0;

    function animateTilt() {
      curX += (desX - curX) * 0.1;
      curY += (desY - curY) * 0.1;
      mockupTilt.style.transform =
        'perspective(1200px) rotateX(' +
        curX.toFixed(2) +
        'deg) rotateY(' +
        curY.toFixed(2) +
        'deg)';

      if (Math.abs(desX - curX) > 0.02 || Math.abs(desY - curY) > 0.02) {
        rafId = window.requestAnimationFrame(animateTilt);
      } else {
        rafId = 0;
      }
    }

    function scheduleTilt() {
      if (!rafId) {
        rafId = window.requestAnimationFrame(animateTilt);
      }
    }

    mockupStage.addEventListener(
      'pointermove',
      function (event) {
        if (event.pointerType !== 'mouse') return;
        var rect = mockupStage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var relX = (event.clientX - rect.left) / rect.width - 0.5;
        var relY = (event.clientY - rect.top) / rect.height - 0.5;
        desX = -relY * maxTilt * 2;
        desY = relX * maxTilt * 2;
        scheduleTilt();
      },
      { passive: true }
    );

    mockupStage.addEventListener('pointerleave', function () {
      desX = 0;
      desY = 0;
      scheduleTilt();
    });
  }

  /* 6. Smooth Accessible FAQ Accordion */
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var trigger = item.querySelector('.faq-trigger');
    var panel = item.querySelector('.faq-panel');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');

      faqItems.forEach(function (other) {
        other.classList.remove('open');
        var otherTrigger = other.querySelector('.faq-trigger');
        var otherPanel = other.querySelector('.faq-panel');
        if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.setAttribute('aria-hidden', 'true');
      });

      if (!isOpen) {
        item.classList.add('open');
        trigger.setAttribute('aria-expanded', 'true');
        panel.setAttribute('aria-hidden', 'false');
      }
    });
  });
})();
