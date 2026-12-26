'use strict';
(() => {
  const COUNTRY_CURRENCY = {
    NG: 'NGN', US: 'USD', CA: 'CAD', GB: 'GBP', IN: 'INR',
    AE: 'AED', ZA: 'ZAR', KE: 'KES', GH: 'GHS', AU: 'AUD',
    FR: 'EUR', DE: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR',
    BE: 'EUR', AT: 'EUR', IE: 'EUR', PT: 'EUR', FI: 'EUR', GR: 'EUR'
  };
  const TIMEZONES = [
    [/^Africa\/Lagos$/, 'NG'],
    [/^Africa\/Accra$/, 'GH'],
    [/^Africa\/Nairobi$/, 'KE'],
    [/^Africa\/Johannesburg$/, 'ZA'],
    [/^Asia\/(Kolkata|Calcutta)$/, 'IN'],
    [/^Asia\/Dubai$/, 'AE'],
    [/^Europe\/London$/, 'GB'],
    [/^Europe\/(Paris|Berlin|Madrid|Rome|Amsterdam|Brussels|Vienna|Dublin|Lisbon|Helsinki|Athens)$/, 'FR'],
    [/^Australia\//, 'AU'],
    [/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax)$/, 'CA'],
    [/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indianapolis)/, 'US'],
    [/^Pacific\/Honolulu$/, 'US']
  ];
  const FALLBACK_RATES = {
    USD: 1, NGN: 1500, EUR: .92, GBP: .79, CAD: 1.36,
    INR: 83.5, AED: 3.67, ZAR: 18.2, KES: 129, GHS: 15.5, AUD: 1.52
  };
  const GEO_KEY = 'jdu-geo-cache';
  const FX_KEY = 'jdu-fx-cache';
  const GEO_TTL = 24 * 60 * 60 * 1000;
  const FX_TTL = 12 * 60 * 60 * 1000;
  const root = document.documentElement;
  const params = new URLSearchParams(window.location.search);

  const state = {
    country: (root.dataset.priceCountry || 'US').toUpperCase(),
    currency: (root.dataset.priceCurrency || 'USD').toUpperCase(),
    rates: { ...FALLBACK_RATES }
  };

  function readCache(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (error) {
      return null;
    }
  }

  function writeCache(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      return;
    }
  }

  function currencyForCountry(code) {
    return COUNTRY_CURRENCY[String(code || '').toUpperCase()] || 'USD';
  }

  function normalizeCurrency(code) {
    const value = String(code || '').toUpperCase();
    return Object.prototype.hasOwnProperty.call(FALLBACK_RATES, value) ? value : null;
  }

  function urlOverride() {
    const country = (params.get('country') || '').toUpperCase();
    const currency = normalizeCurrency(params.get('currency'));
    if (currency) return { country: country || 'US', currency, source: 'override' };
    if (country) return { country, currency: currencyForCountry(country), source: 'override' };
    return null;
  }

  function cachedGeo() {
    const cache = readCache(GEO_KEY);
    if (cache && cache.currency && Date.now() - cache.ts < GEO_TTL) {
      return {
        country: (cache.country || 'US').toUpperCase(),
        currency: normalizeCurrency(cache.currency) || currencyForCountry(cache.country),
        source: 'cache'
      };
    }
    return null;
  }

  async function fetchGeo() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const response = await fetch('https://ipwho.is/', { signal: controller.signal, cache: 'no-store' });
      const data = await response.json();
      if (!data || data.success === false || !data.country_code) return null;
      const country = String(data.country_code).toUpperCase();
      if (!COUNTRY_CURRENCY[country]) return null;
      const result = { country, currency: currencyForCountry(country), source: 'geo' };
      writeCache(GEO_KEY, { ...result, ts: Date.now() });
      return result;
    } catch (error) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  function timezoneGuess() {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    for (const [pattern, country] of TIMEZONES) {
      if (pattern.test(zone)) return { country, currency: currencyForCountry(country), source: 'timezone' };
    }
    return null;
  }

  function languageGuess() {
    const tag = (navigator.language || navigator.userLanguage || '').split('-')[1];
    if (tag && COUNTRY_CURRENCY[tag.toUpperCase()]) {
      const country = tag.toUpperCase();
      return { country, currency: currencyForCountry(country), source: 'language' };
    }
    return { country: 'US', currency: 'USD', source: 'fallback' };
  }

  function format(value, currency) {
    try {
      return new Intl.NumberFormat('en', {
        style: 'currency',
        currency,
        currencyDisplay: 'narrowSymbol',
        maximumFractionDigits: 0
      }).format(value);
    } catch (error) {
      return currency + ' ' + Math.round(value).toLocaleString('en');
    }
  }

  function money(ngnValue, usdValue) {
    const base = Number(ngnValue) || 0;
    const fixedUsd = usdValue === undefined || usdValue === null ? null : Number(usdValue);
    if (state.currency === 'NGN') return format(base, 'NGN');
    if (state.currency === 'USD') return format(fixedUsd !== null ? fixedUsd : base / (state.rates.NGN || FALLBACK_RATES.NGN), 'USD');
    const rate = state.rates[state.currency] || FALLBACK_RATES[state.currency] || 1;
    const ngnRate = state.rates.NGN || FALLBACK_RATES.NGN;
    const usd = fixedUsd !== null ? fixedUsd : base / ngnRate;
    return '≈ ' + format(usd * rate, state.currency);
  }

  function apply() {
    root.dataset.priceCountry = state.country;
    root.dataset.priceCurrency = state.currency;
    document.querySelectorAll('[data-ngn][data-usd]').forEach(element => {
      element.textContent = money(element.dataset.ngn, element.dataset.usd);
    });
    const note = state.currency === 'NGN' || state.currency === 'USD'
      ? ''
      : 'Converted prices are approximate. <a href="https://www.exchangerate-api.com">Rates by Exchange Rate API</a>';
    document.querySelectorAll('[data-rate]').forEach(element => {
      element.innerHTML = note;
    });
    root.classList.remove('price-pending');
    root.classList.add('price-ready');
    document.dispatchEvent(new CustomEvent('jdu-pricing-ready', { detail: { ...state } }));
  }

  async function fetchRates() {
    const cache = readCache(FX_KEY);
    if (cache && cache.rates && Date.now() - cache.ts < FX_TTL) {
      state.rates = { ...FALLBACK_RATES, ...cache.rates };
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const response = await fetch('https://open.er-api.com/v6/latest/USD', { signal: controller.signal, cache: 'no-store' });
      const data = await response.json();
      if (data && data.rates && data.rates.USD === 1) {
        state.rates = { ...FALLBACK_RATES, ...data.rates };
        writeCache(FX_KEY, { rates: data.rates, ts: Date.now() });
      }
    } catch (error) {
      state.rates = { ...FALLBACK_RATES };
    } finally {
      clearTimeout(timer);
    }
  }

  async function init() {
    const detected = urlOverride() || cachedGeo() || await fetchGeo() || timezoneGuess() || languageGuess();
    state.country = detected.country;
    state.currency = detected.currency;
    apply();
    if (state.currency !== 'NGN' && state.currency !== 'USD') {
      await fetchRates();
      if (state.currency !== 'NGN' && state.currency !== 'USD') apply();
    }
  }

  window.JDUPricing = {
    get country() { return state.country; },
    get currency() { return state.currency; },
    format,
    money,
    ready: init()
  };
})();
