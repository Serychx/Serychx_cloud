(() => {
  const recipes = CraftRules.recipes(catalogItems());
  let selectedRecipe = 2, working = false, readyOnly = false, query = '';
  const nav = document.createElement('button'); nav.id = 'craftTab'; nav.className = 'nav'; nav.textContent = 'Крафт'; document.querySelector('nav').append(nav);
  const entry = document.createElement('button'); entry.id = 'craftEntry'; entry.className = 'secondary'; entry.textContent = 'Крафт · открыть верстак'; document.querySelector('.upgrade-banner').append(entry);
  const area = document.createElement('section'); area.id = 'craftView'; area.hidden = true;
  area.innerHTML = `<div class="eyebrow">МАСТЕРСКАЯ ВТОРОЙ ЖИЗНИ</div><div class="section-head upgrade-heading"><h1>Из хлама.<br>С <em>характером.</em></h1><p class="muted">${recipes.length} рецепта. Без случайностей.<br>Результат всегда дороже материалов.</p></div><section class="craft-workbench"><div class="bench-top"><div><span class="eyebrow">ТВОЙ ВЕРСТАК</span><h2 id="craftTitle"></h2></div><span class="craft-guarantee">✓ 100% успех</span></div><div class="craft-surface" id="craftSurface"><div class="craft-materials" id="craftMaterials"></div><div class="craft-direction">→</div><div class="craft-output" id="craftOutput"></div></div><div class="craft-bottom"><div id="craftValue"></div><button class="primary" id="craftButton">Собрать ↗</button></div><p class="craft-message" id="craftStatus" role="status" aria-live="polite"></p></section><div class="scrap-supply"><div><b>Начинаешь с нуля?</b><p>Подбери 4 обрывка по 0,25 Ŧ. Из них можно сделать бумагу, а дальше — что угодно.</p></div><button class="secondary" id="collectScraps">✂ Подобрать 4 обрывка</button></div><div class="section-head recipe-heading"><h2>Книга рецептов <span>${recipes.length}</span></h2><div class="recipe-filters"><input id="recipeSearch" type="search" placeholder="Найти рецепт…" aria-label="Найти рецепт"><label><input type="checkbox" id="readyRecipes"> Хватает ресурсов</label></div></div><div class="recipe-grid" id="recipeGrid"></div>`;
  document.querySelector('main').append(area);
  const oldView = view; view = function (inventory) { area.hidden = true; nav.classList.remove('active'); oldView(inventory); };
  function show() { view(false); $('casesView').hidden = true; $('casesTab').classList.remove('active'); nav.classList.add('active'); area.hidden = false; render(); area.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  nav.onclick = show; entry.onclick = show;
  const available = part => CraftRules.available(state, part.item[1], UpgradeRules.locked).length;
  function render() {
    const recipe = recipes[selectedRecipe], cost = CraftRules.cost(recipe), ok = !!CraftRules.ingredients(state, recipe, UpgradeRules.locked);
    $('craftTitle').textContent = recipe.output[1];
    $('craftMaterials').innerHTML = recipe.parts.map(p => `<div class="material-slot ${available(p) >= p.count ? 'enough' : 'missing'}"><span>${p.item[0]}</span><b>${p.item[1]}</b><small>${Math.min(available(p), p.count)} / ${p.count} шт.</small><em>${fmt(p.item[2] * p.count)} Ŧ</em></div>`).join('<span class="material-plus">+</span>');
    $('craftOutput').innerHTML = `<span class="item-icon">${recipe.output[0]}</span><b>${recipe.output[1]}</b><strong>${fmt(recipe.output[2])} Ŧ</strong><small>1 новый предмет</small>`;
    $('craftValue').innerHTML = `<span>Материалы: <b>${fmt(cost)} Ŧ</b> → результат: <b>${fmt(recipe.output[2])} Ŧ</b></span><small>Прибавка к ценности: +${fmt(recipe.output[2] - cost)} Ŧ · без доплаты</small>`;
    $('craftButton').disabled = working || !ok; $('craftButton').textContent = working ? 'Собираем…' : 'Собрать ↗';
    $('collectScraps').disabled = working;
    if (!working) $('craftStatus').textContent = ok ? 'При сборке указанные материалы расходуются. Предмет сразу попадёт в инвентарь.' : 'Не хватает материалов. Найди их в кейсах или собери по предыдущим рецептам. Предмет в апгрейдере недоступен.';
    const filtered = recipes.filter(r => (!readyOnly || CraftRules.ingredients(state, r, UpgradeRules.locked)) && r.output[1].toLowerCase().includes(query));
    $('recipeGrid').innerHTML = filtered.map(r => { const ready = !!CraftRules.ingredients(state, r, UpgradeRules.locked); return `<button class="recipe-card ${r.id === selectedRecipe ? 'chosen' : ''}" data-recipe="${r.id}" aria-pressed="${r.id === selectedRecipe}" ${working ? 'disabled' : ''}><span class="recipe-state ${ready ? 'ready' : ''}">${ready ? '● Можно собрать' : '○ Нужны ресурсы'}</span><span class="item-icon">${r.output[0]}</span><h3>${r.output[1]}</h3><strong>${fmt(r.output[2])} Ŧ</strong><div class="recipe-parts">${r.parts.map(p => `${p.count} × ${p.item[0]} ${p.item[1]}`).join('<br>')}</div><small>Ресурсов: ${r.parts.reduce((sum, p) => sum + p.count, 0)} · +${fmt(r.output[2] - CraftRules.cost(r))} Ŧ</small></button>`; }).join('') || '<div class="empty">Подходящих рецептов нет. Измени поиск или сними фильтр.</div>';
  }
  $('recipeGrid').onclick = e => { const b = e.target.closest('[data-recipe]'); if (!b || working) return; selectedRecipe = Number(b.dataset.recipe); render(); $('craftSurface').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  $('recipeSearch').oninput = e => { query = e.target.value.toLowerCase().trim(); render(); };
  $('readyRecipes').onchange = e => { readyOnly = e.target.checked; render(); };
  $('collectScraps').onclick = async () => { if (working) return; working = true; for (let i = 0; i < 4; i++)state.inventory.push({ id: crypto.randomUUID(), item: [...CraftRules.scrap] }); save(); update(); render(); $('craftStatus').textContent = 'Подобраны 4 обрывка. Можно приступать к сборке.'; await wait(700); working = false; render(); };
  $('craftButton').onclick = async () => {
    if (working) return;
    const recipe = recipes[selectedRecipe];
    if (!CraftRules.craft(state, recipe, UpgradeRules.locked, crypto.randomUUID())) { render(); return; }
    // Consume ingredients and grant the output in one persisted transaction before animation.
    save(); update(); working = true; render(); $('craftSurface').classList.add('assembling'); $('craftStatus').textContent = 'Соединяем несовместимое…';
    await wait(matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 1600);
    $('craftSurface').classList.remove('assembling'); working = false; render(); renderInventory(); $('craftStatus').textContent = `Готово! ${recipe.output[1]} в инвентаре. Ценность выросла на ${fmt(recipe.output[2] - CraftRules.cost(recipe))} Ŧ.`;
  };
})();


