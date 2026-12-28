(() => {
  let sourceId = null, targetIndex = null, animating = false, spinAnimation = null;
  const catalog = catalogItems().sort((a, b) => a[2] - b[2]);
  const nav = document.createElement('button'); nav.className = 'nav'; nav.id = 'upgradeTab'; nav.textContent = 'Улучшить'; document.querySelector('nav').append(nav);
  const banner = document.createElement('div'); banner.className = 'upgrade-banner'; banner.innerHTML = '<div><span class="eyebrow">ХЛАМ МОЖЕТ БОЛЬШЕ</span><h2>Преврати находку в сокровище</h2><p>Один предмет. Один шанс. Новый уровень.</p></div><button class="primary" id="upgradeEntry">Улучшить ↗</button>'; $('cases').after(banner);
  const area = document.createElement('section'); area.id = 'upgradeView'; area.hidden = true; area.innerHTML = `<div class="eyebrow">ЛАБОРАТОРИЯ СОМНИТЕЛЬНЫХ ЧУДЕС</div><div class="section-head upgrade-heading"><h1>Хлам.<br>Но <em>лучше.</em></h1><p class="muted">Чем дороже цель, тем ниже шанс.<br>Улучшение бесплатно. Спасение — за тугрики.</p></div><section class="workbench upgrade-bench"><div class="upgrade-orbit" id="upgradeOrbit"><div class="rainbow-ring"></div><div class="orbit-center" id="upgradeCenter"></div></div><div class="upgrade-info" id="upgradeInfo"></div><div class="upgrade-controls" id="upgradeControls"></div><p class="upgrade-status" id="upgradeStatus" role="status" aria-live="polite"></p></section><section class="upgrade-selection" id="upgradeSelection"><div class="section-head"><h2>01 — Поставь предмет из инвентаря</h2><span class="muted">Он станет основой улучшения</span></div><div class="loot-grid" id="upgradeSources"></div><div class="section-head target-heading"><h2>02 — Выбери, что хочешь получить</h2><span class="muted">Только предметы дороже исходного</span></div><div class="loot-grid" id="upgradeTargets"></div></section>`; document.querySelector('main').append(area);
  const oldView = view; view = function (inventory) { area.hidden = true; nav.classList.remove('active'); oldView(inventory); };
  function show() { view(false); $('casesView').hidden = true; $('casesTab').classList.remove('active'); nav.classList.add('active'); area.hidden = false; render(); area.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  nav.onclick = show; $('upgradeEntry').onclick = show;
  const arrow = document.createElement('div'); arrow.className = 'upgrade-arrow'; arrow.id = 'upgradeArrow'; arrow.innerHTML = '<span></span>'; $('upgradeOrbit').append(arrow);
  const legend = document.createElement('div'); legend.className = 'wheel-legend'; legend.innerHTML = '<span>🟢 Улучшение</span><span>🔴 Провал</span>'; $('upgradeOrbit').after(legend);
  const oldInventory = renderInventory; renderInventory = function () { oldInventory(); $('inventoryGrid').querySelectorAll('[data-sell]').forEach(b => { if (UpgradeRules.locked(state, b.dataset.sell)) { b.disabled = true; b.textContent = 'В апгрейдере · ожидает решения'; } }); $('sellAll').disabled = !state.inventory.some(x => !UpgradeRules.locked(state, x.id)); };
  const oldSell = $('inventoryGrid').onclick; $('inventoryGrid').onclick = e => { const b = e.target.closest('[data-sell]'); if (b && UpgradeRules.locked(state, b.dataset.sell)) return; oldSell(e); };
  $('sellAll').onclick = () => { const available = state.inventory.filter(x => !UpgradeRules.locked(state, x.id)); state.balance += available.reduce((n, x) => n + x.item[2], 0); state.inventory = state.inventory.filter(x => UpgradeRules.locked(state, x.id)); save(); update(); renderInventory(); };
  const percent = p => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(p * 100) + '%';
  function option(item, attr, chosen, label) { return tile(item).replace('<div class="loot"', `<div class="loot ${chosen ? 'chosen' : ''}"`).replace('</strong>', `</strong><button class="secondary" ${attr} aria-pressed="${chosen}">${label}</button>`); }
  function render() {
    const u = state.upgrade, source = state.inventory.find(x => x.id === sourceId), target = catalog[targetIndex];
    const chance = u ? UpgradeRules.chance(u.source.item, u.target) : source && target ? UpgradeRules.chance(source.item, target) : 0;
    $('upgradeOrbit').style.setProperty('--green-angle', `${chance * 360}deg`);
    arrow.hidden = !u && (!source || !target);
    if (!animating || u?.phase !== 'spinning') arrow.style.transform = `rotate(${u ? (u.angle ?? UpgradeRules.angle(chance, u.success, .5)) : 0}deg)`;
    $('upgradeOrbit').className = 'upgrade-orbit' + (animating ? (u?.phase === 'rolling' ? ' rolling' : ' spinning') : u ? (['won', 'saved'].includes(u.phase) ? ' success' : u.phase === 'failed' || u.phase === 'lost' ? ' failure' : '') : '');
    const item = u ? (u.phase === 'won' ? u.target : u.source.item) : source?.item;
    $('upgradeCenter').innerHTML = item ? `<span class="item-icon">${item[0]}</span><h3>${item[1]}</h3><span>${fmt(item[2])} Ŧ</span>` : '<span class="orbit-placeholder">＋</span><h3>Поставь предмет</h3><span>Выбери находку ниже</span>';
    $('upgradeSelection').hidden = !!u;
    if (u) {
      $('upgradeInfo').innerHTML = `<span>ЦЕЛЬ: ${u.target[0]} ${u.target[1]} · ${fmt(u.target[2])} Ŧ</span><strong>${percent(UpgradeRules.chance(u.source.item, u.target))}</strong><small>шанс улучшения</small>`;
      $('upgradeControls').innerHTML = '';
      if (animating) { $('upgradeStatus').textContent = u.phase === 'rolling' ? 'Кубик решает судьбу находки…' : 'Пересобираем реальность…'; if (u.phase === 'rolling') $('upgradeCenter').innerHTML = '<div class="die">?</div><span>БРОСОК D21</span>'; return; }
      if (u.phase === 'failed') {
        $('upgradeControls').innerHTML = `<div class="rescue-box"><b>Улучшение не удалось. Предмет пока сохранён.</b><p>Один спасбросок d21 за <strong>${u.fee} Ŧ</strong>.<br><strong>15–21</strong> — предмет остаётся; <strong>1–14</strong> — теряется.<br>Шанс спасения: 7 из 21 (33,33%).</p><button class="primary" id="rescueBtn" ${state.balance < u.fee ? 'disabled' : ''}>Бросить d21 · ${u.fee} Ŧ</button><button class="text-button" id="declineBtn">Отказаться и потерять предмет</button></div>`;
        $('rescueBtn').onclick = () => {
    const oldBalance = state.balance; // Запоминаем баланс до траты на спасбросок
    if (!UpgradeRules.rescue(state, Math.random())) return;
    save();
    
    // Плавно уменьшаем баланс на стоимость спасения
    FX.animateBalance('#balance', oldBalance, state.balance, 500);
    
    $('rescueBtn').disabled = true;
    // Твой текущий код запуска анимации колеса апгрейдера (например, startRoll() или spinWheel())
};

        $('upgradeStatus').textContent = state.balance < u.fee ? 'Не хватает тугриков. Можно заработать их в бесплатном кейсе — предмет дождётся решения.' : 'Предмет заблокирован для продажи до твоего решения.';
      } else {
        const messages = { won: 'Успех! Улучшенный предмет уже в инвентаре.', saved: 'Спасение удалось! Исходный предмет остался в инвентаре.', lost: 'Предмет потерян. Попробуй с новой находкой.' };
        $('upgradeStatus').textContent = messages[u.phase] || '';
        if (u.die) $('upgradeControls').innerHTML = `<div class="dice-result"><span class="die">${u.die}</span><b>D21 · ${u.die >= 15 ? 'СПАСЁН' : 'ПОТЕРЯН'}</b></div>`;
        $('upgradeControls').insertAdjacentHTML('beforeend', '<button class="secondary" id="againUpgrade">Новое улучшение ↗</button>'); $('againUpgrade').onclick = () => { if (animating) return; state.upgrade = null; sourceId = null; targetIndex = null; save(); render(); };
      } return;
    }
    if (source && (!target || target[2] <= source.item[2])) targetIndex = null;
    const goal = catalog[targetIndex];
    $('upgradeInfo').innerHTML = source && goal ? `<span>ЦЕЛЬ: ${goal[0]} ${goal[1]} · ${fmt(goal[2])} Ŧ</span><strong>${percent(UpgradeRules.chance(source.item, goal))}</strong><small>80% × стоимость исходного / стоимость цели</small>` : '<strong>— %</strong><small>Выбери исходный предмет и цель</small>';
    $('upgradeControls').innerHTML = `<button class="primary" id="startUpgrade" ${!source || !goal || busy || state.pending ? 'disabled' : ''}>Улучшить ↗</button>`; $('startUpgrade').onclick = start;
    $('upgradeStatus').textContent = state.pending || busy ? 'Сначала заверши открытие кейса.' : 'При успехе исходный предмет заменится выбранным. При неудаче — один платный шанс его спасти.';
    $('upgradeSources').innerHTML = state.inventory.length ? state.inventory.map(x => option(x.item, `data-source="${x.id}"`, x.id === sourceId, x.id === sourceId ? 'Выбран ✓' : 'Поставить')).join('') : '<div class="empty">Нет предметов для улучшения.<br><br><button class="secondary" id="getFreeCase">Открыть бесплатный кейс ↗</button></div>';
    if ($('getFreeCase')) $('getFreeCase').onclick = () => { view(false); select(0); };
    $('upgradeTargets').innerHTML = source ? catalog.map((x, i) => x[2] > source.item[2] ? option(x, `data-target="${i}"`, i === targetIndex, percent(UpgradeRules.chance(source.item, x)) + ' · Выбрать') : '').join('') || '<div class="empty">Это самая дорогая находка. Выбери другой предмет.</div>' : '<div class="empty">Сначала поставь предмет из инвентаря.</div>';
  }
  $('upgradeSources').onclick = e => { const b = e.target.closest('[data-source]'); if (!b || state.upgrade) return; sourceId = b.dataset.source; targetIndex = null; render(); };
  $('upgradeTargets').onclick = e => { const b = e.target.closest('[data-target]'); if (!b || state.upgrade) return; targetIndex = Number(b.dataset.target); render(); };
  async function start() {
    if (animating || busy || !catalog[targetIndex] || !UpgradeRules.start(state, sourceId, catalog[targetIndex], random())) return;
    save(); animating = true; render();
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 4300;
    const stop = state.upgrade.angle;
    spinAnimation = arrow.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${1800 + stop}deg)` }], { duration, easing: 'cubic-bezier(.12,.65,.12,1)', fill: 'forwards' });
    await spinAnimation.finished;
    arrow.style.transform = `rotate(${stop}deg)`; spinAnimation.cancel(); spinAnimation = null;
    UpgradeRules.finish(state); save(); animating = false; update(); renderInventory(); render();
  }
  async function rescue() { if (animating || !UpgradeRules.rescue(state, random())) return; save(); update(); animating = true; render(); await wait(matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 1800); UpgradeRules.finishRescue(state); save(); animating = false; update(); renderInventory(); render(); }
  // Results are persisted before animation: reload never grants another roll or charges twice.
  if (state.upgrade) { UpgradeRules.finish(state); UpgradeRules.finishRescue(state); save(); update(); show(); }
})();

