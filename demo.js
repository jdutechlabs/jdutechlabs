'use strict';
(() => {
  const key = document.body.dataset.demo;
  const d = DEMOS[key];
  if (!d) return;
  const money = (value, usd) => window.JDUPricing ? window.JDUPricing.money(value, usd) : new Intl.NumberFormat('en-NG', {style:'currency',currency:'NGN',maximumFractionDigits:0}).format(value);
  const socials = [
    ['facebook','Facebook','https://www.facebook.com/share/1AGTYxvbGn/'],
    ['github','GitHub','https://github.com/jdutechlabs'],
    ['instagram','Instagram','https://www.instagram.com/jdutechlabsceo'],
    ['telegram','Telegram','https://t.me/jdusupporbot'],
    ['x','X','https://x.com/jdutechlabsceo'],
    ['youtube','YouTube','https://youtube.com/@jdutechlabs?si=DXwwiFXtkubCDUiE']
  ];
  const socialLinks = size => `<div class="social-icons demo-socials" aria-label="Social links">${socials.map(([name,label,url])=>`<a class="social-link" data-social="${name}" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="${label}"><img src="assets/icons/${name}.svg" alt="" width="${size}" height="${size}"></a>`).join('')}</div>`;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const storage = {
    get(name, fallback) { try { return JSON.parse(localStorage.getItem(`jdu-${key}-${name}`)) ?? fallback; } catch { return fallback; } },
    set(name, value) { try { localStorage.setItem(`jdu-${key}-${name}`, JSON.stringify(value)); } catch { /* The experience also works without device storage. */ } }
  };
  let bag = storage.get('bag', []);
  if (!Array.isArray(bag)) bag = [];
  bag = bag.filter(item => item && Number.isInteger(item.index) && d.products[item.index]?.price && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99 && typeof item.size === 'string' && (!d.products[item.index].sizes ? item.size === '' : d.products[item.index].sizes.includes(item.size)));
  let favorites = storage.get('favorites', []);
  if (!Array.isArray(favorites)) favorites = [];
  favorites = favorites.filter(index => Number.isInteger(index) && d.products[index]);
  let activeCategory = 'all';
  let toastTimer;
  let quickIndex = null;
  const isShop = !d.booking && !d.properties;
  document.title = d.title;
  document.querySelector('meta[name="description"]').content = `${d.intro} A JDU Tech Labs concept website.`;
  const options = d.services.map(s => `<option>${escape(s)}</option>`).join('');
  document.querySelector('#demo-root').innerHTML = `
    <a class="skip-link" href="#main">Skip to content</a>
    <div class="demo-notice">A concept experience by <a href="index.html">JDU Tech Labs</a> · Like what you see? <a href="https://t.me/JDUtechlabsCEO" target="_blank" rel="noopener noreferrer">Let's build yours ↗</a></div>
    <header class="site-header"><a class="demo-brand" href="demo-${key}.html">${escape(d.brand)}</a><nav id="main-nav" aria-label="Main navigation"><a href="#collection">${d.properties ? 'Properties' : d.booking ? 'Services' : key === 'restaurant' ? 'The menu' : 'The collection'}</a><a href="#story">Our story</a>${d.memberships ? '<a href="#memberships">Memberships</a>' : ''}<a href="#contact">${d.booking || key === 'restaurant' ? 'Book a visit' : 'Get in touch'}</a></nav><div class="header-actions"><button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark theme" aria-pressed="false"><svg class="theme-icon theme-icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"></circle><path d="M12 2.5v2.4M12 19.1v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.5 12h2.4M19.1 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"></path></svg><svg class="theme-icon theme-icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"></path></svg><span class="theme-toggle-text" data-theme-label>Dark mode</span></button>${socialLinks(18)}${isShop ? '<button class="bag-button" data-open-bag aria-haspopup="dialog">Your bag <span id="bag-count">0</span></button>' : ''}<button class="menu-toggle" aria-label="Open navigation" aria-controls="main-nav" aria-expanded="false"><span></span><span></span></button></div></header>
    <main id="main"><section class="demo-hero section-shell"><div class="demo-hero-copy"><div class="demo-kicker">${d.kicker}</div><h1>${d.headline}</h1><p>${d.intro}</p><div class="demo-hero-buttons"><a class="button button-dark" href="#collection">${d.primary} ↗</a><a class="button button-outline" href="#story">${d.secondary}</a></div><div class="hero-mini-note"><span aria-hidden="true">✳</span>${d.mini}</div></div><div class="demo-hero-image"><img src="${photo(d.hero,1200)}" alt="${d.heroAlt}" fetchpriority="high"><div class="image-note"><b>${d.note[0]}</b>${d.note[1]}</div></div></section>
    <div class="demo-benefits section-shell">${d.benefits.map(b=>`<div><span aria-hidden="true">✳</span>${b}</div>`).join('')}</div>
    <section id="collection" class="section-shell demo-section"><div class="section-heading"><div><p class="eyebrow">${d.properties ? 'THE PROPERTY EDIT' : d.booking ? 'FIND YOUR RITUAL' : 'A FEW GOOD FAVOURITES'}</p><h2>${d.catalogTitle}</h2></div><p>${d.catalogIntro}</p></div>
    ${d.properties ? `<form class="search-form" id="property-search"><div class="field"><label for="search-keyword">Location or keyword</label><input id="search-keyword" name="keyword" type="search" placeholder="Try Guzape, Jabi, or apartment"></div><div class="field"><label for="search-type">Property type</label><select id="search-type" name="type"><option value="all">All property types</option><option>House</option><option>Apartment</option><option>Land</option></select></div><div class="field"><label for="search-budget">Budget</label><select id="search-budget" name="budget"><option value="all">Any budget</option><option value="0-15000000">Up to ₦15 million</option><option value="15000000-30000000">₦15–30 million</option><option value="30000000-50000000">₦30–50 million</option><option value="50000000-999999999">₦50 million+</option></select></div><button class="button button-dark" type="submit">Find a place ↗</button></form><div class="catalog-filters"><button class="filter-chip active" data-property-mode="all" aria-pressed="true">All properties</button><button class="filter-chip" data-property-mode="saved" aria-pressed="false">Your shortlist <span id="saved-count">${favorites.length}</span></button><button class="filter-chip" id="reset-search" type="button">Reset search ↺</button></div><p class="results-count" aria-live="polite" id="results-count"></p>` : `<div class="catalog-filters" role="group" aria-label="Filter ${d.booking ? 'services' : 'products'}"><button class="filter-chip active" data-category="all" aria-pressed="true">All ${d.booking ? 'services' : 'favourites'}</button>${d.categories.map(c=>`<button class="filter-chip" data-category="${c}" aria-pressed="false">${c}</button>`).join('')}</div>`}
    <div class="catalog-grid" id="catalog"></div><p class="empty-results" id="empty-results" hidden>No matches just yet. Try another filter${d.properties ? ' or reset your search' : ''}.</p></section>
    <section class="story-section" id="story"><div class="section-shell demo-section story-grid"><img class="story-image" src="${photo(d.storyImage)}" alt="${d.storyAlt}" loading="lazy"><div class="story-copy"><p class="eyebrow">${d.storyKicker}</p><h2>${d.storyTitle}</h2><p>${d.story}</p><p>${d.storyMore}</p><div class="story-signature">${d.signature}</div></div></div></section>
    <section class="section-shell demo-section"><p class="eyebrow">THE SMALL THINGS MATTER</p><div class="detail-grid">${d.details.map(item=>`<article><span>${item[0]} /</span><h3>${item[1]}</h3><p>${item[2]}</p></article>`).join('')}</div></section>
    ${d.memberships ? `<section id="memberships" class="section-shell demo-section"><div class="section-heading"><div><p class="eyebrow">YOUR ROUTINE. YOUR WAY.</p><h2>Invest in showing up.</h2></div><p>Choose your starting point. Ask about membership and confirm the details directly.</p></div><div class="membership-grid">${[
      {name:'Basic',price:15000,items:['Gym access · 6am–6pm','One class per week','Locker room access']},
      {name:'Pro',price:30000,items:['Extended gym access','Unlimited classes','Personal trainer · 2× / week','Nutrition guidance']},
      {name:'Elite',price:50000,items:['Everything in Pro','Daily personal training','Custom meal planning','Recovery sessions']}
    ].map((p,i)=>`<article class="membership-card ${i===1?'featured':''}"><span class="eyebrow">${i===1?'FIND YOUR MOMENTUM':'BUILD YOUR ROUTINE'}</span><h3>${p.name}</h3><div class="plan-price"><b data-membership-price="${p.price}">${money(p.price)}</b><span> / month</span></div><ul>${p.items.map(li=>`<li>${li}</li>`).join('')}</ul><button class="button button-dark" data-service="${p.name} membership">Explore ${p.name} ↗</button></article>`).join('')}</div><div class="section-heading" style="margin-top:55px"><div><p class="eyebrow">THE WEEKLY RHYTHM</p><h2>Make time for you.</h2></div><p>Sample class schedule for this concept studio. Request your preferred session below.</p></div><div class="schedule">${[['MON / WED','Strength Foundations','6:30am · 6:00pm'],['TUE / THU','Boxing & Conditioning','7:00am · 6:30pm'],['FRI / SAT','HIIT Club','7:00am · 9:00am'],['SAT / SUN','Yoga & Mobility','8:00am · 10:00am']].map(s=>`<article><p class="eyebrow">${s[0]}</p><h3>${s[1]}</h3><strong>${s[2]}</strong></article>`).join('')}</div></section>` : ''}
    <section class="demo-contact" id="contact"><div class="section-shell demo-contact-grid"><div class="demo-contact-copy"><p class="eyebrow">LET’S MAKE IT HAPPEN</p><h2>${d.contactTitle}</h2><p>${d.contactIntro}</p><dl class="contact-facts"><div><dt>The neighbourhood</dt><dd>${d.address}</dd></div><div><dt>The usual hours</dt><dd>${d.hours.replaceAll('\n','<br>')}</dd></div></dl><p class="form-note">This is a concept website. Requests open a conversation with JDU Tech Labs, the studio behind this demo.</p></div><form class="inquiry-form" id="inquiry-form"><div class="form-row"><div class="field"><label for="customer-name">Your name</label><input id="customer-name" name="name" autocomplete="name" placeholder="Full name" required maxlength="100"></div><div class="field"><label for="customer-phone">Phone number</label><input id="customer-phone" name="phone" type="tel" autocomplete="tel" placeholder="Your contact number" required minlength="7" maxlength="30"></div></div><div class="field"><label for="customer-service">${d.properties ? 'What are you looking for?' : 'What do you have in mind?'}</label><select id="customer-service" name="service">${options}</select></div><div class="form-row"><div class="field"><label for="customer-date">Preferred date</label><input id="customer-date" name="date" type="date" ${d.booking || key==='restaurant' ? 'required' : ''}></div><div class="field"><label for="customer-time">Preferred time</label><input id="customer-time" name="time" type="time" ${d.booking || key==='restaurant' ? 'required' : ''}></div></div><div class="field"><label for="customer-notes">Anything else? <span class="muted">(optional)</span></label><textarea id="customer-notes" name="notes" placeholder="Tell us a little more…" maxlength="1500"></textarea></div><button class="button button-dark" type="submit">${d.booking || key==='restaurant' ? 'Send booking request' : 'Start the conversation'} ↗</button><p class="form-note">Your details will be copied to your clipboard so you can paste them in Telegram. ${d.booking || key==='restaurant' ? 'Your appointment is confirmed only after a reply.' : 'Availability, delivery, and final pricing are confirmed in conversation.'}</p></form></div></section>
    ${d.newsletter ? `<section class="newsletter section-shell"><div><p class="eyebrow">KEEP A GOOD THING GOING</p><h2>${key==='bakery'?'A little joy in your inbox.':'Stay in the know.'}</h2><p>Interested in news and fresh arrivals? Request email updates.</p></div><form id="newsletter-form" class="newsletter-form"><div class="field"><label for="newsletter-email">Email address</label><input id="newsletter-email" type="email" name="email" placeholder="you@example.com" autocomplete="email" maxlength="254" required></div><button type="submit" class="button button-dark">Request updates ↗</button></form></section>` : ''}
    </main><footer class="demo-footer section-shell"><a class="demo-brand" href="#main">${escape(d.brand)}</a><span>© 2026 · A JDU Tech Labs concept experience</span>${socialLinks(20)}<a href="index.html#work">Explore more concepts ↗</a></footer><aside class="demo-credit"><span>Your business. This kind of attention to detail.</span><a href="https://t.me/JDUtechlabsCEO" target="_blank" rel="noopener noreferrer">Let’s create your website ↗</a></aside>
    <dialog class="dialog" id="bag-dialog" aria-labelledby="bag-title"><div class="dialog-header"><h2 id="bag-title">A few good choices.</h2><button class="close-dialog" aria-label="Close bag" data-close-dialog>×</button></div><div class="dialog-content" id="bag-content"></div></dialog><dialog class="dialog" id="quick-dialog" aria-labelledby="quick-title"><div class="dialog-header"><h2 id="quick-title">A closer look.</h2><button class="close-dialog" aria-label="Close product details" data-close-dialog>×</button></div><div class="dialog-content" id="quick-content"></div></dialog><div class="toast" id="toast" role="status" hidden></div>`;

  const catalog = document.querySelector('#catalog');
  const bagDialog = document.querySelector('#bag-dialog');
  const quickDialog = document.querySelector('#quick-dialog');
  const contactForm = document.querySelector('#inquiry-form');
  const dateInput = document.querySelector('#customer-date');
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
  dateInput.min = today;
  dateInput.addEventListener('input', () => dateInput.setCustomValidity(''));
  function toast(text) { const element=document.querySelector('#toast');clearTimeout(toastTimer);element.textContent=text;element.hidden=false;toastTimer=setTimeout(()=>{element.hidden=true;},3000); }
  async function telegram(message) { try { await navigator.clipboard.writeText(message); } catch (error) { /* Clipboard may be unavailable. */ } window.open('https://t.me/JDUtechlabsCEO', '_blank', 'noopener,noreferrer'); }
  function renderCatalog() {
    let shown = 0;
    const search = d.properties ? new FormData(document.querySelector('#property-search')) : null;
    catalog.innerHTML = d.products.map((p,index)=>{
      if (d.properties) {
        const keyword=String(search.get('keyword')).trim().toLowerCase();
        const type=search.get('type');
        const budget=search.get('budget');
        const [min,max]=budget==='all'?[0,Infinity]:budget.split('-').map(Number);
        if ((activeCategory==='saved'&&!favorites.includes(index)) || !`${p.name} ${p.location} ${p.category}`.toLowerCase().includes(keyword) || (type!=='all'&&p.category!==type) || p.price<min || p.price>max) return '';
      } else if (activeCategory!=='all' && p.category!==activeCategory) return '';
      shown++;
      return `<article class="catalog-card"><div class="catalog-image"><img src="${photo(p.image,650)}" alt="${escape(p.name)}" loading="lazy">${p.badge?`<span class="catalog-badge">${p.badge}</span>`:''}${d.properties?`<button class="favorite-button" data-favorite="${index}" aria-label="${favorites.includes(index)?'Remove':'Save'} ${escape(p.name)} ${favorites.includes(index)?'from':'to'} shortlist" aria-pressed="${favorites.includes(index)}">${favorites.includes(index)?'♥':'♡'}</button>`:isShop?`<button class="quick-button" data-quick="${index}" aria-haspopup="dialog">A closer look ↗</button>`:''}</div><div class="catalog-body"><span class="product-category">${p.location||p.category}</span><h3>${p.name}</h3><p class="catalog-description">${p.description}</p>${d.properties?`<div class="property-features">${p.beds?`<span>${p.beds} beds</span><span>${p.baths} baths</span>`:''}<span>${p.area} sqm</span></div>`:''}<div class="catalog-bottom"><span class="catalog-price">${p.price?money(p.price)+(p.rent?' / year':''): 'Find your session'}</span>${d.properties?`<button class="inquiry-button" data-inquire="${index}">Enquire ↗</button>`:d.booking?`<button class="inquiry-button" data-service="${p.name}">Book a session ↗</button>`:`<button class="add-button" ${p.sizes?`data-quick="${index}" aria-haspopup="dialog"`:`data-add="${index}"`}>${p.sizes?'Choose size':'Add to bag'} +</button>`}</div></div></article>`;
    }).join('');
    document.querySelector('#empty-results').hidden = shown>0;
    if(d.properties) document.querySelector('#results-count').textContent=`${shown} ${shown===1?'property':'properties'} ${activeCategory==='saved'?'in your shortlist':'to explore'} · Illustrative listings, not live inventory`;
  }
  function saveBag(){storage.set('bag',bag);const count=document.querySelector('#bag-count');if(count)count.textContent=bag.reduce((total,item)=>total+item.quantity,0);}
  function addToBag(index,size='') {
    const p=d.products[index];if(!p||!p.price)return;
    if(p.sizes&&!p.sizes.includes(size)){openQuick(index);return;}
    const existing=bag.find(item=>item.index===index&&item.size===size);
    if(existing&&existing.quantity>=99){toast('Maximum 99 per selection.');return;}
    if(existing)existing.quantity++;else bag.push({index,size,quantity:1});
    saveBag();toast(`${p.name}${size?` (${size})`:''} added to your bag.`);
  }
  function openQuick(index) {
    quickIndex = index;
    const p=d.products[index];
    document.querySelector('#quick-title').textContent=p.name;
    document.querySelector('#quick-content').innerHTML=`<img class="quick-image" src="${photo(p.image)}" alt="${escape(p.name)}"><p class="quick-description">${p.description}</p><p class="quick-price">${money(p.price)}</p>${p.sizes?`<div class="quick-options"><label for="product-size">Choose your size</label><select id="product-size">${p.sizes.map(s=>`<option>${s}</option>`).join('')}</select></div>`:''}<button class="button button-dark" id="quick-add">Add to your bag +</button>`;
    document.querySelector('#quick-add').addEventListener('click',()=>{addToBag(index,document.querySelector('#product-size')?.value||'');quickDialog.close();});
    quickDialog.showModal();
  }
  function renderBag(){
    const content=document.querySelector('#bag-content');
    if(!bag.length){content.innerHTML='<p class="bag-empty">Your bag is waiting for something good.</p><button class="button button-outline" data-close-dialog style="width:100%;margin-top:20px">Keep exploring ↗</button>';return;}
    const total=bag.reduce((sum,item)=>sum+d.products[item.index].price*item.quantity,0);
    content.innerHTML=bag.map((item,index)=>{const p=d.products[item.index];return `<div class="bag-line"><img src="${photo(p.image,150)}" alt="${escape(p.name)}"><div><h3>${p.name}${item.size?` · ${escape(item.size)}`:''}</h3><p>${money(p.price*item.quantity)}</p><div class="quantity-controls"><button data-quantity="${index}" data-delta="-1" aria-label="Decrease quantity of ${escape(p.name)}">−</button><span aria-label="Quantity">${item.quantity}</span><button data-quantity="${index}" data-delta="1" aria-label="Increase quantity of ${escape(p.name)}">+</button></div></div><button class="remove-item" data-remove="${index}" aria-label="Remove ${escape(p.name)}">Remove</button></div>`;}).join('')+`<div class="bag-total"><span>Subtotal</span><strong>${money(total)}</strong></div><button class="button button-dark bag-checkout" id="checkout">Review order in Telegram ↗</button><p class="form-note">Concept checkout: your selections go to JDU Tech Labs on Telegram. No payment is collected. Delivery, availability, and final total must be confirmed in conversation.</p>`;
  }
  document.addEventListener('click',event=>{
    const target=event.target.closest('button');if(!target)return;
    if(target.matches('[data-open-bag]')){renderBag();bagDialog.showModal();}
    if(target.matches('[data-close-dialog]'))target.closest('dialog').close();
    if(target.matches('[data-quick]'))openQuick(Number(target.dataset.quick));
    if(target.matches('[data-add]'))addToBag(Number(target.dataset.add));
    if(target.matches('[data-category]')){activeCategory=target.dataset.category;document.querySelectorAll('[data-category]').forEach(b=>{const active=b===target;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});renderCatalog();}
    if(target.matches('[data-quantity]')){const index=Number(target.dataset.quantity);bag[index].quantity=Math.min(99,bag[index].quantity+Number(target.dataset.delta));if(bag[index].quantity<=0)bag.splice(index,1);saveBag();renderBag();}
    if(target.matches('[data-remove]')){bag.splice(Number(target.dataset.remove),1);saveBag();renderBag();}
    if(target.id==='checkout'){
      const lines=bag.map(item=>`${item.quantity} × ${d.products[item.index].name}${item.size?` (size ${item.size})`:''} — ${money(d.products[item.index].price*item.quantity)}`);
      const total=bag.reduce((sum,item)=>sum+d.products[item.index].price*item.quantity,0);
      telegram(`Hi JDU Tech Labs! I’m exploring the ${d.brand} concept and would like to discuss this ${d.checkout}:\n\n${lines.join('\n')}\n\nSubtotal: ${money(total)}\nPlease confirm availability, delivery, and the final total.`);
    }
    if(target.matches('[data-service]')){const service=target.dataset.service;const select=document.querySelector('#customer-service');const option=[...select.options].find(o=>o.value===service);if(option)select.value=service;else{select.value=d.services[0];document.querySelector('#customer-notes').value=`I'd like to book: ${service}.`;}document.querySelector('#contact').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});document.querySelector('#customer-name').focus({preventScroll:true});}
    if(target.matches('[data-inquire]')){const p=d.products[Number(target.dataset.inquire)];telegram(`Hi JDU Tech Labs, I’m exploring the Prestige Properties concept. I’d like to discuss ${p.name} in ${p.location}, listed at ${money(p.price)}${p.rent?' per year':''}. Please share more information.`);}
    if(target.matches('[data-favorite]')){const index=Number(target.dataset.favorite);const saved=favorites.includes(index);favorites=saved?favorites.filter(i=>i!==index):[...favorites,index];storage.set('favorites',favorites);document.querySelector('#saved-count').textContent=favorites.length;if(activeCategory==='saved')renderCatalog();else{target.textContent=saved?'♡':'♥';target.setAttribute('aria-pressed',String(!saved));target.setAttribute('aria-label',`${saved?'Save':'Remove'} ${d.products[index].name} ${saved?'to':'from'} shortlist`);}toast(saved?'Removed from your shortlist.':'Saved to your shortlist.');}
    if(target.matches('[data-property-mode]')){activeCategory=target.dataset.propertyMode;document.querySelectorAll('[data-property-mode]').forEach(b=>{b.classList.toggle('active',b===target);b.setAttribute('aria-pressed',String(b===target));});renderCatalog();}
    if(target.id==='reset-search'){document.querySelector('#property-search').reset();activeCategory='all';document.querySelectorAll('[data-property-mode]').forEach(b=>{const active=b.dataset.propertyMode==='all';b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});renderCatalog();}
  });
  document.querySelector('#property-search')?.addEventListener('submit',event=>{event.preventDefault();renderCatalog();});
  contactForm.addEventListener('submit',event=>{
    event.preventDefault();
    const form=new FormData(contactForm);
    if(dateInput.value&&dateInput.value<today){dateInput.setCustomValidity('Please choose today or a future date.');dateInput.reportValidity();return;}
    if(!String(form.get('name')).trim()){document.querySelector('#customer-name').value='';contactForm.reportValidity();return;}
    const lines=[`Hi JDU Tech Labs! I’m exploring the ${d.brand} concept.`,d.formTitle,`Name: ${String(form.get('name')).trim()}`,`Phone: ${String(form.get('phone')).trim()}`,`Request: ${form.get('service')}`];
    if(form.get('date'))lines.push(`Preferred date: ${form.get('date')}`);
    if(form.get('time'))lines.push(`Preferred time: ${form.get('time')}`);
    if(String(form.get('notes')).trim())lines.push(`Notes: ${String(form.get('notes')).trim()}`);
    telegram(lines.join('\n'));toast('Your request is copied. Paste it in Telegram.');
  });
  document.querySelector('#newsletter-form')?.addEventListener('submit',event=>{event.preventDefault();const email=new FormData(event.target).get('email');telegram(`Hi JDU Tech Labs! I’m exploring the ${d.brand} concept and would like to request email updates.\nEmail: ${email}\nPlease let me know what’s available.`);toast('Your email update request is copied. Paste it in Telegram.');});
  const menu=document.querySelector('.menu-toggle');const nav=document.querySelector('#main-nav');
  function closeMenu(){nav.classList.remove('is-open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');}
  menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';nav.classList.toggle('is-open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');});
  nav.addEventListener('click',event=>{if(event.target.closest('a'))closeMenu();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu();});
  document.addEventListener('click',event=>{if(!event.target.closest('.site-header'))closeMenu();});
  document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}}));
  document.addEventListener('jdu-pricing-ready',()=>{
    renderCatalog();
    saveBag();
    if(bagDialog.open)renderBag();
    document.querySelectorAll('[data-membership-price]').forEach(el=>{el.textContent=money(Number(el.dataset.membershipPrice));});
    if(quickDialog.open&&quickIndex!==null){quickDialog.close();openQuick(quickIndex);}
  });
  renderCatalog();saveBag();
})();
