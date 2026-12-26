'use strict';
const menuButton = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('#main-nav');

function closeMenu() {
  if (!menuButton || !mainNav) return;
  mainNav.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
}

if (menuButton && mainNav) {
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    mainNav.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  mainNav.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 860) closeMenu();
  }, { passive: true });
}

document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(chip => {
      const active = chip === button;
      chip.classList.toggle('active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-category]').forEach(project => {
      project.hidden = button.dataset.filter !== 'all' && project.dataset.category !== button.dataset.filter;
    });
  });
});

(() => {
    document.querySelectorAll('a').forEach(link => {
      if (link.textContent.trim() === 'Security & Research') link.textContent = 'Security Checks';
    });
    const storageKey = 'jdu-currency';
    const localeCurrencies = {
      US: 'USD', GB: 'GBP', IE: 'EUR', DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR',
      GH: 'GHS', KE: 'KES', ZA: 'ZAR', CA: 'CAD', AU: 'AUD', IN: 'INR'
    };
    const region = (navigator.language || '').split('-')[1];
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    let selected = localStorage.getItem(storageKey);
    if (!selected) selected = timezone === 'Africa/Lagos' ? 'NGN' : (localeCurrencies[region] || 'USD');

    const header = document.querySelector('.site-header');
    if (header) {
      const control = document.createElement('div');
      control.className = 'currency-control';
      control.innerHTML = '<label for="currency-selector">Currency</label><select id="currency-selector" aria-label="Display currency"><option value="NGN">NGN</option><option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option><option value="GHS">GHS</option><option value="KES">KES</option><option value="ZAR">ZAR</option><option value="CAD">CAD</option><option value="AUD">AUD</option><option value="INR">INR</option></select>';
      header.insertBefore(control, header.querySelector('.menu-toggle'));
    }

    const selector = document.querySelector('#currency-selector');
    if (selector) {
      if (![...selector.options].some(option => option.value === selected)) {
        const option = document.createElement('option');
        option.value = selected;
        option.textContent = selected;
        selector.appendChild(option);
      }
      selector.value = selected;
    }

    const formatMoney = (value, currency) => new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'NGN' ? 0 : 0
    }).format(value);

    const updatePrices = (currency, rates = null) => {
      document.querySelectorAll('[data-package]').forEach(card => {
        const valueNode = card.querySelector('.price-value');
        const suffix = card.querySelector(':scope > span:last-child');
        if (!valueNode) return;
        let value;
        let approximate = false;

        if (currency === 'NGN') {
          value = Number(card.dataset.ngn);
        } else if (rates && rates[currency]) {
          value = Number(card.dataset.usd) * rates[currency];
          approximate = true;
        } else if (currency === 'USD') {
          value = Number(card.dataset.usd);
        } else {
          value = Number(card.dataset.usd);
          approximate = true;
          if (currency !== 'USD') {
            value = null;
          }
        }

        if (value !== null) valueNode.textContent = formatMoney(value, currency);
        const priceCard = card.closest('.pricing-card');
        const label = priceCard ? priceCard.querySelector('.plan-usd') : null;
        if (label) label.textContent = approximate ? 'Starting from · approximate' : 'Starting from';
        if (suffix) suffix.textContent = ' / project';
      });
    };

    let rates = null;
    if (selected === 'NGN') {
      updatePrices(selected);
    } else if (selected === 'USD') {
      updatePrices(selected);
    } else {
      const requestedCurrency = selected;
      fetch('https://open.er-api.com/v6/latest/USD')
        .then(response => {
          if (!response.ok) throw new Error('Rate request failed');
          return response.json();
        })
        .then(data => {
          if (!data.rates) throw new Error('No rates returned');
          rates = data.rates;
          updatePrices(selected, rates);
        })
        .catch(() => {
          if (selected !== requestedCurrency) return;
          selected = 'USD';
          if (selector) selector.value = 'USD';
          localStorage.setItem(storageKey, 'USD');
          updatePrices('USD');
        });
    }

    if (selector) selector.addEventListener('change', () => {
      selected = selector.value;
      localStorage.setItem(storageKey, selected);
      if (selected === 'NGN') {
        updatePrices(selected);
        return;
      }
      if (selected === 'USD') {
        updatePrices(selected);
        return;
      }
      if (rates) {
        updatePrices(selected, rates);
        return;
      }
      const requestedCurrency = selected;
      fetch('https://open.er-api.com/v6/latest/USD')
        .then(response => {
          if (!response.ok) throw new Error('Rate request failed');
          return response.json();
        })
        .then(data => {
          if (!data.rates) throw new Error('No rates returned');
          rates = data.rates;
          updatePrices(selected, rates);
        })
        .catch(() => {
          if (selected !== requestedCurrency) return;
          selected = 'USD';
          if (selector) selector.value = 'USD';
          localStorage.setItem(storageKey, 'USD');
          updatePrices('USD');
        });
    });

    const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    if (finePointer.matches && !reducedMotion.matches) {
      const glow = document.createElement('div');
      glow.className = 'cursor-glow';
      document.body.appendChild(glow);
      window.addEventListener('pointermove', event => {
        glow.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`;
      }, { passive: true });
      document.querySelectorAll('.pricing-card, .capability-card, .service-detail, .writing-card, .article-contact').forEach(card => {
        card.addEventListener('pointermove', event => {
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - .5;
          const y = (event.clientY - rect.top) / rect.height - .5;
          card.style.transform = `perspective(900px) rotateX(${y * -3}deg) rotateY(${x * 3}deg) translateY(-3px)`;
        });
        card.addEventListener('pointerleave', () => { card.style.transform = ''; });
      });
    }
  })();
