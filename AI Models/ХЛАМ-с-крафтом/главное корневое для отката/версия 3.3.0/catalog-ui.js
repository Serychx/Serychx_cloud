(() => {
  const toolbar = document.createElement('div'); toolbar.className = 'catalog-toolbar'; toolbar.innerHTML = '<label><span>Найти кейс или предмет</span><input id="caseSearch" type="search" placeholder="Например, космос или гитара" aria-label="Поиск кейсов"></label><label><span>Порядок</span><select id="caseSort"><option value="price">Сначала доступные</option><option value="expensive">Сначала дорогие</option><option value="name">По названию</option></select></label><span id="caseMatches" class="muted"></span>'; $('cases').before(toolbar);
  $('cases').classList.add('expanded-cases');
  const empty = document.createElement('p'); empty.className = 'empty'; empty.hidden = true; empty.textContent = 'Таких кейсов нет. Попробуй другое название.'; $('cases').after(empty);
  function filterCases() { const q = $('caseSearch').value.trim().toLowerCase(), order = $('caseSort').value; const buttons = [...$('cases').querySelectorAll('[data-case]')]; buttons.sort((a, b) => { const x = cases[+a.dataset.case], y = cases[+b.dataset.case]; return order === 'name' ? x.name.localeCompare(y.name, 'ru') : order === 'expensive' ? y.price - x.price : x.price - y.price; }); let count = 0; for (const b of buttons) { const c = cases[+b.dataset.case]; b.hidden = !(c.name + ' ' + c.items.map(x => x[1]).join(' ')).toLowerCase().includes(q); if (!b.hidden) count++; $('cases').append(b); } empty.hidden = count > 0; $('caseMatches').textContent = `Показано ${count} из ${cases.length} · ${catalogItems().length} предмета`; }
  const originalRender = renderCases; renderCases = function () { originalRender(); filterCases(); }; $('caseSearch').oninput = filterCases; $('caseSort').onchange = filterCases; filterCases();
  // Keep searches outside the result grid so choosing a new source does not lose focus.
  const targetSearch = document.createElement('input'); targetSearch.type = 'search'; targetSearch.className = 'catalog-search'; targetSearch.placeholder = 'Найти цель улучшения…'; targetSearch.setAttribute('aria-label', 'Поиск цели улучшения'); $('upgradeTargets').before(targetSearch);
  function filterTargets() { const q = targetSearch.value.trim().toLowerCase(); for (const card of $('upgradeTargets').querySelectorAll('.loot')) card.hidden = !card.textContent.toLowerCase().includes(q); }
  targetSearch.oninput = filterTargets; new MutationObserver(filterTargets).observe($('upgradeTargets'), { childList: true });
})();

$('cookieButton').onclick = () => {
    const oldBalance = state.balance; 
    Economy.click(state);
    save();

    // Заменили 300 на 800 — теперь баланс крутится плавно и не спеша
    if (typeof FX !== 'undefined' && FX.animateBalance) {
        FX.animateBalance('#balance', oldBalance, state.balance, 800);
    }

    setTimeout(() => {
        const btn = document.getElementById('cookieButton');
        const bal = document.getElementById('balance');
        if (!btn || !bal) return;

        const start = btn.getBoundingClientRect();
        const end = bal.getBoundingClientRect();

        const coin = document.createElement('span');
        coin.className = 'cookie-flying-text';
        coin.textContent = '+0,10 ₮';

        const startX = start.left + (start.width / 2) - 25;
        const startY = start.top + 10;

        coin.style.left = startX + 'px';
        coin.style.top = startY + 'px';
        document.body.append(coin);

        const deltaX = (end.left + end.width / 2) - startX - 20;
        const deltaY = end.top - startY;

        // Заменили duration с 700 на 1200 — циферка летит плавно по дуге
        const animation = coin.animate([
            { transform: 'translate(0, 0) scale(1)', opacity: 1 },
            { transform: `translate(${deltaX * 0.3}px, ${deltaY * 0.4}px) scale(1.25)`, opacity: 0.9, offset: 0.3 },
            { transform: `translate(${deltaX}px, ${deltaY}px) scale(0.3)`, opacity: 0 }
        ], { duration: 1200, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });

        animation.onfinish = () => {
            coin.remove();
            bal.animate([
                { transform: 'scale(1)' },
                { transform: 'scale(1.12)', color: '#d3fc77' },
                { transform: 'scale(1)' }
            ], { duration: 300 });
        };

        btn.animate([
            { transform: 'scale(1)' },
            { transform: 'scale(0.85) rotate(-5deg)' },
            { transform: 'scale(1.05) rotate(3deg)' },
            { transform: 'scale(1)' }
        ], { duration: 300, easing: 'ease-out' });
    }, 10);
};
