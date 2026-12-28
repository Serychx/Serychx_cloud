(() => {
  const cookie = document.createElement('aside'); cookie.className = 'cookie-widget'; cookie.innerHTML = '<div><span class="eyebrow">КРОШКИ ДОХОДА</span><b>Печенька на удачу</b><small>Каждый клик: +0,10 Ŧ</small></div><button id="cookieButton" aria-label="Печенька: получить 0,10 тугрика">🍪</button><span id="cookieNotice" class="sr-only" aria-live="polite"></span>';
  document.querySelector('header').after(cookie);
  $('cookieButton').onclick = () => {
    Economy.click(state); save(); update(); $('cookieNotice').textContent = `Баланс: ${state.balance.toFixed(2)} тугрика`;
    const start = $('cookieButton').getBoundingClientRect(), end = $('balance').getBoundingClientRect();
    const coin = document.createElement('span'); coin.className = 'cookie-coin'; coin.textContent = '+0,10 Ŧ'; coin.style.left = start.left + 'px'; coin.style.top = start.top + 'px'; document.body.append(coin);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animation = coin.animate([{ transform: 'translate(0,0) scale(.9)', opacity: 1 }, { transform: `translate(${(end.left - start.left) * .4}px,${end.top - start.top - 45}px) scale(1.15)`, opacity: 1, offset: .45 }, { transform: `translate(${end.left - start.left}px,${end.top - start.top}px) scale(.5)`, opacity: 0 }], { duration: reduced ? 100 : 950, easing: 'ease-in-out' });
    animation.onfinish = () => coin.remove(); $('cookieButton').animate([{ transform: 'scale(.86) rotate(-10deg)' }, { transform: 'scale(1) rotate(0deg)' }], { duration: 180 });
    if (!area.hidden) syncButtons();
    // A failed upgrade can become affordable while its panel stays open.
    if ($('rescueBtn') && state.upgrade?.phase === 'failed') { $('rescueBtn').disabled = state.balance < state.upgrade.fee; if (!$('rescueBtn').disabled) $('upgradeStatus').textContent = 'Теперь хватает тугриков на спасбросок.'; }
  };
  const nav = document.createElement('button'); nav.id = 'marketTab'; nav.className = 'nav'; nav.textContent = 'Рынок'; document.querySelector('nav').append(nav);
  const area = document.createElement('section'); area.id = 'marketView'; area.hidden = true; area.innerHTML = `<div class="eyebrow"><span></span> БАРАХОЛКА В ПРЯМОМ ЭФИРЕ</div><div class="section-head upgrade-heading"><h1>Поймай<br><em>свою цену.</em></h1><p class="muted">Боты приходят и уходят.<br>Каждое предложение — на одну сделку.</p></div><div class="market-toolbar"><div class="market-filters"><button data-market-filter="all" class="secondary active">Все предложения</button><button data-market-filter="sell" class="secondary">Купить у ботов</button><button data-market-filter="buy" class="secondary">Продать ботам</button></div><span class="muted">32 предложения · новая цена каждые 45–180 сек.</span><input id="marketSearch" class="catalog-search" type="search" aria-label="Поиск на рынке" placeholder="Название предмета или бота…"></div><p class="market-message" id="marketStatus" role="status" aria-live="polite">Сравнивай цену бота с обычной стоимостью предмета.</p><div id="marketGrid" class="market-grid"></div><p class="market-footnote">Это игровые боты. Таймеры продолжают идти, пока страница закрыта. Перезагрузка не обновляет действующие предложения.</p>`; document.querySelector('main').append(area);
  let filter = 'all', marketQuery = ''; const catalog = catalogItems();
  const oldView = view; view = function (inventory) { area.hidden = true; nav.classList.remove('active'); oldView(inventory); };
  nav.onclick = () => { view(false); $('casesView').hidden = true; $('casesTab').classList.remove('active'); area.hidden = false; nav.classList.add('active'); refresh(); render(); area.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  function refresh() { if (Economy.refresh(state, catalog, Date.now(), random, () => crypto.randomUUID(), UpgradeRules.locked)) { save(); return true; } return false; }
  function owns(offer) { return state.inventory.some(x => x.item[1] === offer.item[1] && !UpgradeRules.locked(state, x.id)); }
  function render() {
    $('marketGrid').innerHTML = state.market.offers.filter(x => (filter === 'all' || x.side === filter) && (x.item[1] + ' ' + x.bot).toLowerCase().includes(marketQuery)).map((o, i) => `<article class="market-card ${o.done ? 'closed' : ''}" style="--rarity:${colors[o.item[4]]}"><div class="bot-heading"><span class="bot-avatar">${['🤖', '👾', '👽', '🤠'][i % 4]}</span><div><b>${o.bot}</b><small>БОТ · ${o.side === 'sell' ? 'ПРОДАВЕЦ' : 'ПОКУПАТЕЛЬ'}</small></div><time data-timer="${o.id}"></time></div><div class="offer-item"><span>${o.item[0]}</span><div><h3>${o.item[1]}</h3><small>Обычная цена: ${fmt(o.item[2])} Ŧ</small></div></div><div class="offer-price"><strong>${fmt(o.price)} Ŧ</strong><span>${o.side === 'sell' ? 'Ты платишь' : 'Ты получаешь'}<br>${o.price >= o.item[2] ? '+' : ''}${fmt(Economy.money(o.price - o.item[2]))} Ŧ к обычной цене</span></div><button class="${o.side === 'sell' ? 'secondary' : 'primary'}" data-trade="${o.id}"></button><div class="offer-life"><span data-life="${o.id}"></span></div></article>`).join(''); syncButtons(); tick();
  }
  function syncButtons() { for (const b of $('marketGrid').querySelectorAll('[data-trade]')) { const o = state.market.offers.find(x => x.id === b.dataset.trade); if (!o) continue; const enough = o.side === 'sell' ? Economy.money(state.balance) >= o.price : owns(o); b.disabled = o.done || o.expiresAt <= Date.now() || !enough; b.textContent = o.done ? 'Сделка завершена' : !enough ? (o.side === 'sell' ? 'Не хватает тугриков' : 'Нет свободного предмета') : (o.side === 'sell' ? 'Купить за ' : 'Продать за ') + fmt(o.price) + ' Ŧ'; } }
  function tick() { for (const o of state.market.offers) { const t = $('marketGrid').querySelector(`[data-timer="${o.id}"]`), bar = $('marketGrid').querySelector(`[data-life="${o.id}"]`); if (!t) continue; const seconds = Math.max(0, Math.ceil((o.expiresAt - Date.now()) / 1000)); t.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; t.classList.toggle('urgent', seconds < 15); bar.style.width = Math.max(0, (o.expiresAt - Date.now()) / o.duration * 100) + '%'; } }
  area.querySelector('.market-filters').onclick = e => { const b = e.target.closest('[data-market-filter]'); if (!b) return; filter = b.dataset.marketFilter; area.querySelectorAll('[data-market-filter]').forEach(x => x.classList.toggle('active', x === b)); render(); };
 $('marketGrid').onclick = e => {
    const b = e.target.closest('[data-trade]');
    if (!b) return;
    
    // Запоминаем баланс ДО сделки
    const oldBalance = state.balance; 
    
    const result = Economy.trade(state, b.dataset.trade, Date.now(), UpgradeRules.locked, () => crypto.randomUUID());
    if (result.error) {
        $('marketStatus').textContent = result.error;
        return;
    }
    
    save();
    
    // Вместо резкого прыжка запускаем плавный счетчик тугриков!
    FX.animateBalance('#balance', oldBalance, state.balance, 600);
    
    $('count').textContent = state.inventory.length;
    if ($('openBtn')) $('openBtn').disabled = busy || !!state.pending || state.balance < cases[selected].price;
    
    renderInventory();
    render(); // Перерисовываем карточки рынка
    
    $('marketStatus').textContent = result.offer.side === 'sell' 
        ? `Куплено: ${result.offer.item[1]}. Предмет в инвентаре.` 
        : `${result.offer.bot} купил предмет. +${fmt(result.offer.price)} Ŧ на баланс.`;
};

  $('marketSearch').oninput = e => { marketQuery = e.target.value.trim().toLowerCase(); render(); };
  refresh(); setInterval(() => { if (document.hidden || area.hidden) return; if (refresh()) render(); else { tick(); syncButtons(); } }, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !area.hidden) { refresh(); render(); } });
})();


