(() => {
  let quantity = 1, quick = false;
  const controls = document.createElement('div'); controls.className = 'batch-controls'; controls.innerHTML = `<label>Кейсов в стопке <select id="batchCount" aria-label="Количество кейсов">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join('')}</select></label><label class="quick-toggle"><input id="quickOpen" type="checkbox"> Быстрое открытие <small>без прокрутки</small></label><strong id="batchCost"></strong>`;
  $('stage').before(controls);
  const reels = document.createElement('div'); reels.id = 'batchReels'; reels.className = 'batch-reels'; reels.hidden = true; $('stage').append(reels);
  const results = document.createElement('div'); results.id = 'batchResults'; results.className = 'batch-results'; results.hidden = true; $('stage').after(results);
  const originalUpdate = update; update = function () { originalUpdate(); const cost = cases[selected].price * quantity; $('balance').textContent = state.balance.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); $('batchCost').textContent = cost ? `Всего ${fmt(cost)} Ŧ` : 'Бесплатно'; $('openBtn').disabled = busy || !!state.pending || Economy.money(state.balance) < cost; $('batchCount').disabled = busy || !!state.pending; $('quickOpen').disabled = busy || !!state.pending; };
  $('batchCount').onchange = e => { quantity = Number(e.target.value); update(); }; $('quickOpen').onchange = e => quick = e.target.checked;
  const originalReset = resetStage; resetStage = function () { results.hidden = true; $('stage').hidden = false; $('stage').classList.remove('batch-spinning'); reels.hidden = true; originalReset(); update(); };
  showResult = function () {
    if (!state.pending) return;
    const list = state.pending.results;
    $('roulette').classList.remove('visible'); reels.hidden = true; $('stage').hidden = true; $('result').hidden = true; results.hidden = false;
    results.classList.toggle('single', list.length === 1);
    results.innerHTML = list.map(x => `<article class="loot" style="--rarity:${colors[x.item[4]]}"><span class="chance">${rarities[x.item[4]]}</span><span class="item-icon">${x.item[0]}</span><h3>${x.item[1]}</h3><strong>${fmt(x.item[2])} Ŧ</strong><button class="primary" data-result="${x.id}" data-keep="no">Продать</button><button class="secondary" data-result="${x.id}" data-keep="yes">Сохранить</button></article>`).join('');
    $('resultActions').hidden = false; $('openBtn').hidden = true; $('openHint').hidden = true;
    $('sellBtn').textContent = `Продать всё · ${fmt(list.reduce((s, x) => s + x.item[2], 0))} Ŧ`; $('keepBtn').textContent = `Сохранить всё (${list.length})`;
    $('status').textContent = `Осталось находок: ${list.length}. Выбери судьбу каждой или всей стопки.`; renderCases(); update();
  };
  function settle(ids, keep, from) {
    if (busy) return;
    const oldBalance = state.balance; // Запоминаем баланс до совершения сделки
    const picked = Economy.settle(state, ids, keep, () => crypto.randomUUID()); if (!picked.length) return;
    save(); 
    
    if (keep && from) { 
        const start = from.getBoundingClientRect(), end = $('inventoryTab').getBoundingClientRect(); 
        const fly = document.createElement('div'); fly.className = 'flying'; 
        // Если предметов несколько, летит коробка 📦, если один — его эмодзи (индекс 0 в массиве item)
        fly.textContent = picked.length > 1 ? '📦' : picked[0].item[0]; 
        fly.style.left = start.left + 'px'; fly.style.top = start.top + 'px'; 
        document.body.append(fly); 
        const motion = fly.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${end.left - start.left}px,${end.top - start.top}px) scale(.15)`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.4,0,.4,1)' }); 
        motion.onfinish = () => fly.remove(); 
    }
    
    if (state.pending) showResult(); else { 
        resetStage(); 
        $('status').textContent = keep ? 'Находки сохранены в инвентарь.' : 'Находки проданы. Тугрики на балансе.'; 
    }
    
    // Вместо обычного update() крутим баланс плавно через наш движок!
    FX.animateBalance('#balance', oldBalance, state.balance, 600);
    $('count').textContent = state.inventory.length; 
    renderInventory(); 
}

  results.onclick = e => { const b = e.target.closest('[data-result]'); if (b) settle([b.dataset.result], b.dataset.keep === 'yes', b); };
  $('sellBtn').onclick = () => settle(state.pending?.results.map(x => x.id) || [], false, $('sellBtn'));
  $('keepBtn').onclick = () => settle(state.pending?.results.map(x => x.id) || [], true, $('keepBtn'));
  openCase = async function () {
    if (busy || !Economy.open(state, selected, cases[selected], quantity, draw, () => crypto.randomUUID())) return;
    busy = true; save(); update(); renderCases(); $('openBtn').hidden = true; $('openHint').hidden = true;
    if (quick || matchMedia('(prefers-reduced-motion: reduce)').matches) { busy = false; showResult(); return; }
    $('status').textContent = `На верстак спускается стопка: ${quantity} шт.`; $('mainBox').dataset.stack = quantity; $('mainBox').className = 'main-box drop' + (quantity > 1 ? ' stacked' : '');
    await wait(850); $('mainBox').className = 'main-box opened' + (quantity > 1 ? ' stacked' : ''); await wait(350); $('mainBox').style.opacity = 0;
    $('stage').classList.add('batch-spinning'); reels.hidden = false;
    reels.innerHTML = state.pending.results.map((result, index) => { const entries = Array.from({ length: 37 }, () => draw(cases[selected])); entries[30] = result.item; return `<div class="batch-lane"><span class="lane-number">${index + 1}</span><div class="lane-pointer"></div><div class="batch-track">${entries.map(x => `<div class="reel-item"><span>${x[0]}</span><small>${x[1]}</small></div>`).join('')}</div></div>`; }).join('');
    $('status').textContent = 'В каждой строке — своя находка. Стопка открывается…';
    const animations = [...reels.querySelectorAll('.batch-track')].map((track, index) => { const center = track.parentElement.clientWidth / 2 - 55; return track.animate([{ transform: `translateX(${center}px)` }, { transform: `translateX(${center - 30 * 110}px)` }], { duration: 3800 + index * 110, easing: 'cubic-bezier(.12,.7,.16,1)', fill: 'forwards' }); });
    await Promise.all(animations.map(a => a.finished)); await wait(250); busy = false; showResult();
  };
  $('openBtn').onclick = openCase;
  // Upgrade old single-item saves and recover the entire paid stack after reload.
  if (state.pending && !state.pending.results) { state.pending.results = [{ id: crypto.randomUUID(), item: state.pending.item }]; state.pending.total = 1; save(); }
  if (state.pending) showResult(); update();
})();
