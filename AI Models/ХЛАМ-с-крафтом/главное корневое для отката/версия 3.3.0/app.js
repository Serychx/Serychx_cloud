const rarities = ['ОБЫЧНЫЙ', 'НЕОБЫЧНЫЙ', 'РЕДКИЙ', 'ЭПИЧЕСКИЙ', 'ЛЕГЕНДАРНЫЙ'];
const colors = ['#9da99a', '#d3fc77', '#7dc6f5', '#c49bfa', '#f3c86b'];
const cases = [
    { name: 'У дома', tag: 'НАЧНИ С МАЛОГО', price: 0, color: '#c3a17b', light: '#d9bc94', accent: '#d3fc77', items: [['🧻', 'Клочок бумаги', 1, 35, 0], ['🥫', 'Пустая банка', 2, 25, 0], ['🧦', 'Одинокий носок', 4, 20, 0], ['👟', 'Дырявый кед', 7, 12, 1], ['💰', 'Счастливая монетка', 15, 7, 2], ['🦆', 'Резиновый друг', 40, 1, 3]] },
    { name: 'Гаражный вайб', tag: 'ЕСТЬ ЧЕМ ПОЖИВИТЬСЯ', price: 25, color: '#6f8d69', light: '#91ad81', accent: '#b5d6a3', items: [['🔩', 'Ржавый болт', 5, 32, 0], ['🧤', 'Рабочая перчатка', 12, 26, 0], ['🔧', 'Ключ без хозяина', 25, 22, 1], ['📻', 'Дедушкин приёмник', 55, 14, 2], ['🛹', 'Скейт из нулевых', 120, 5, 3], ['💿', 'Секретный альбом', 350, 1, 4]] },
    { name: 'Забытый чердак', tag: 'ПЫЛЬ ВЕКОВ', price: 100, color: '#797198', light: '#a396be', accent: '#c0afe5', items: [['🕯️', 'Огарок свечи', 20, 32, 0], ['🧸', 'Плюшевый ветеран', 45, 26, 1], ['🕰️', 'Часы с историей', 100, 22, 2], ['📷', 'Плёночная камера', 220, 14, 2], ['🎮', 'Ретро-приставка', 500, 5, 3], ['💎', 'Бабушкин «пластик»', 1500, 1, 4]] },
    { name: 'Золотая свалка', tag: 'МУСОР ВЫСШЕЙ ПРОБЫ', price: 500, color: '#a9853e', light: '#d6b566', accent: '#edcc80', items: [['📦', 'Коробка из коробки', 100, 32, 1], ['🏺', 'Ваза без ручки', 225, 26, 2], ['☎️', 'Звонок из прошлого', 500, 22, 2], ['🏆', 'Кубок неизвестного', 1100, 14, 3], ['👑', 'Почти настоящая корона', 2500, 5, 4], ['🛸', 'НЛО с пробегом', 7500, 1, 4]] }
];
Expansion.add(cases);
function catalogItems() { return [...new Map(cases.flatMap(c => c.items).map(x => [x[1], x])).values()]; }
const $ = id => document.getElementById(id); const fmt = n => n.toLocaleString('ru-RU'); const key = 'hlam-game-v1'; let selected = 0, busy = false, state = { balance: 0, inventory: [], pending: null, opened: 0 };
try { const s = JSON.parse(localStorage.getItem(key)); if (s && Number.isFinite(s.balance) && s.balance >= 0 && Array.isArray(s.inventory)) state = { ...state, ...s }; } catch { }
function save() { state.balance = Math.round((state.balance + Number.EPSILON) * 100) / 100; try { localStorage.setItem(key, JSON.stringify(state)); } catch { $('status').textContent = 'Сохранение в браузере недоступно. Не закрывай вкладку.'; } }
function box(c) { return `<div class="box-scene" style="--box:${c.color};--boxlight:${c.light}"><div class="box-body"></div><div class="box-lid"></div><div class="box-stamp">ХЛАМ<small>HANDLE WITH CURIOSITY</small></div></div>`; }
function update() { $('balance').textContent = fmt(state.balance); $('count').textContent = state.inventory.length; $('openBtn').disabled = busy || !!state.pending || state.balance < cases[selected].price; }
function tile(item, chance = false) { return `<div class="loot" style="--rarity:${colors[item[4]]}">${chance ? `<span class="chance">${item[3]}%</span>` : `<span class="chance">${rarities[item[4]]}</span>`}<span class="item-icon">${item[0]}</span><h3>${item[1]}</h3><strong>${fmt(item[2])} Ŧ</strong></div>`; }
function select(i) { if (busy || state.pending) return; selected = i; renderCases(); $('selectedName').textContent = cases[i].name; $('mainBox').innerHTML = box(cases[i]); $('mainBox').className = 'main-box'; $('stage').querySelector('.stage-number').textContent = `${String(i + 1).padStart(2, "0")} / ${cases.length}`; $('lootGrid').innerHTML = cases[i].items.map(x => tile(x, true)).join(''); $('openHint').textContent = cases[i].price ? `${fmt(cases[i].price)} тугриков за открытие` : 'Бесплатно. Сколько угодно раз.'; $('status').textContent = state.balance < cases[i].price ? 'Не хватает тугриков — начни с бесплатного кейса.' : ''; update(); }
function renderCases() { $('cases').innerHTML = cases.map((c, i) => `<button class="case ${selected === i ? 'selected' : ''}" style="--accent:${c.accent}" data-case="${i}" aria-pressed="${selected === i}" ${busy || state.pending ? 'disabled' : ''}><span class="case-label">${c.tag}</span>${box(c)}<h3>${c.name}</h3><div class="case-bottom"><b>${c.price ? fmt(c.price) + ' Ŧ' : 'Бесплатно'}</b><span>${c.items.length} находок ↗</span></div></button>`).join(''); }
function random() { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }
function draw(c, r = random()) { let total = 0; return c.items.find(item => (total += item[3]) > r * 100) || c.items.at(-1); }
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function openCase() {
    if (busy || !state.pending || state.balance < cases[selected].price) return;
    busy = true;
    state.balance -= cases[selected].price;
    update();
    renderCases();
    $('openBtn').hidden = true;
    $('openHint').hidden = true;
    
    // Вытаскиваем случайный предмет из кейса
    const item = draw(cases[selected]);
    state.pending = { id: crypto.randomUUID(), item };
    save();

    // Запускаем эффект падения коробки
    $('mainBox').className = 'main-box drop'; 
    await wait(850); 
    
    // ВОТ ОН, НАШ ШАГ 3: стеклянный взрыв и вылет из коробки!
    $('mainBox').className = 'main-box opened';
    FX.popFromBox('#mainBox'); 
    await wait(300);

    showResult();
    busy = false;
}

function showResult() { const x = state.pending.item; $('roulette').classList.remove('visible'); $('mainBox').style.opacity = 0; $('result').hidden = false; $('result').style.setProperty('--rarity', colors[x[4]]); $('result').innerHTML = `<small>${rarities[x[4]]} ПРЕДМЕТ</small><span class="item-icon">${x[0]}</span><h3>${x[1]}</h3><p>${fmt(x[2])} Ŧ</p>`; $('resultActions').hidden = false; $('openBtn').hidden = true; $('openHint').hidden = true; $('sellBtn').textContent = `Продать за ${fmt(x[2])} Ŧ`; $('status').textContent = 'Ну что, сокровище или на продажу?'; renderCases(); update(); }
function resetStage() { state.pending = null; save(); $('result').hidden = true; $('resultActions').hidden = true; $('mainBox').style.opacity = 1; $('openBtn').hidden = false; $('openHint').hidden = false; select(selected); }
function sellResult() {
    if (busy || !state.pending) return;
    busy = true;

    const value = state.pending.item; 
    const oldBalance = state.balance;
    const emoji = state.pending.item;

    FX.flyToWallet(emoji, $('result'), '#balance');

    $('result').animate([
        { opacity: 1, transform: 'scale(1) filter(blur(0px))' },
        { opacity: 0, transform: 'scale(0.9) filter(blur(8px))' }
    ], { duration: 500, fill: 'forwards' });

    // Увеличили задержку до 1200мс, чтобы дать предмету долететь с кайфом
    setTimeout(() => {
        $('result').hidden = true;
        $('resultActions').hidden = true;
        state.balance += value;
        resetStage();
        FX.animateBalance('#balance', oldBalance, state.balance, 900); // Баланс крутится дольше
        busy = false;
        $('status').textContent = `+${fmt(value)} тугриков. Хлам превращается в возможности.`;
    }, 1200); 
}


async function keepResult() {
    if (busy || !state.pending) return;
    busy = true;
    $('sellBtn').disabled = true;
    $('keepBtn').disabled = true;

    const item = state.pending.item;
    const from = $('result').getBoundingClientRect();
    const to = $('inventoryTab').getBoundingClientRect();

    state.inventory.push({ id: crypto.randomUUID(), item });
    state.pending = null;
    save();
    update();

    const fly = document.createElement('div');
    fly.className = 'flying';
    // ИСПРАВЛЕНО: Берем эмодзи предмета (индекс 0 в массиве)
    fly.textContent = item[0]; 
    fly.style.left = from.left + from.width / 2 - 30 + 'px';
    fly.style.top = from.top + 30 + 'px';
    document.body.append(fly);

    $('result').hidden = true;
    fly.getBoundingClientRect();
    fly.style.transform = `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top - from.top - 30}px) scale(0.18) rotate(25deg)`;
    fly.style.opacity = '0.2';

    await wait(850);
    fly.remove();
    busy = false;
    $('sellBtn').disabled = false;
    $('keepBtn').disabled = false;
    resetStage();
    $('status').textContent = 'Находка в инвентаре. Коллекция становится страннее.';
    renderInventory();
}


function renderInventory() { $('inventorySummary').textContent = `${state.inventory.length} предметов · Общая ценность ${fmt(state.inventory.reduce((sum, x) => sum + x.item[2], 0))} Ŧ`; $('sellAll').disabled = !state.inventory.length; $('inventoryGrid').innerHTML = state.inventory.length ? state.inventory.map(x => tile(x.item).replace('</strong>', '</strong>' + `<button class="secondary" data-sell="${x.id}">Продать за ${fmt(x.item[2])} Ŧ</button>`)).join('') : '<div class="empty">Пока здесь только пыль.<br><br>Открой кейс и сохрани свою первую находку.</div>'; }
function view(inventory) { $('casesView').hidden = inventory; $('inventoryView').hidden = !inventory; $('casesTab').classList.toggle('active', !inventory); $('inventoryTab').classList.toggle('active', inventory); if (inventory) renderInventory(); }
$('cases').addEventListener('click', e => { const b = e.target.closest('[data-case]'); if (b) select(Number(b.dataset.case)); }); $('openBtn').onclick = openCase; $('sellBtn').onclick = sellResult; $('keepBtn').onclick = keepResult; $('inventoryTab').onclick = () => view(true); $('casesTab').onclick = () => view(false); $('oddsBtn').onclick = () => $('lootGrid').scrollIntoView({ behavior: 'smooth', block: 'center' });
$('inventoryGrid').onclick = e => {
    const b = e.target.closest('[data-sell]');
    if (!b) return;
    const i = state.inventory.findIndex(x => x.id === b.dataset.sell);
    if (i < 0) return;
    const oldBalance = state.balance;
    state.balance += state.inventory[i].item[2];
    state.inventory.splice(i, 1);
    save();
    FX.animateBalance('#balance', oldBalance, state.balance, 500);
    $('count').textContent = state.inventory.length;
    renderInventory();
};
$('sellAll').onclick = () => {
    const oldBalance = state.balance;
    state.balance += state.inventory.reduce((sum, x) => sum + x.item[2], 0);
    state.inventory = [];
    save();
    FX.animateBalance('#balance', oldBalance, state.balance, 800);
    $('count').textContent = state.inventory.length;
    renderInventory();
};

// Keep one active game tab to prevent two tabs overwriting the same wallet.
if (navigator.locks) navigator.locks.request('hlam-game-tab', { ifAvailable: true }, lock => { if (!lock) { document.querySelectorAll('button').forEach(b => b.disabled = true); $('status').textContent = 'Игра уже открыта в другой вкладке. Закрой её и обнови эту страницу.'; return; } return new Promise(() => { }); });
const pending = state.pending; state.pending = null; select(pending?.caseIndex ?? 0); state.pending = pending; if (pending) showResult();


$('cookieButton').onclick = (e) => {
    const oldBalance = state.balance;
    state.balance += 0.10; 
    save();
    
    // Плавный бегущий счетчик тугриков в кошельке
    FX.animateBalance('#balance', oldBalance, state.balance, 300);
    
    // Вычисляем точные экранные координаты печеньки и кошелька
    const start = $('cookieButton').getBoundingClientRect();
    const end = $('balance').getBoundingClientRect();
    
    const coin = document.createElement('span'); 
    coin.className = 'cookie-flying-text'; 
    coin.textContent = '+0,10 ₮'; 
    
    // Точка старта - строго центр печеньки (работает и на ПК, и на мобилках)
    const startX = start.left + (start.width / 2) - 25;
    const startY = start.top + 10;
    
    coin.style.left = startX + 'px'; 
    coin.style.top = startY + 'px'; 
    document.body.append(coin);
    
    // Расстояние полета от печеньки до кошелька
    const deltaX = (end.left + end.width / 2) - startX - 20;
    const deltaY = end.top - startY;
    
    // Запускаем полет по дуге: плавно летит в кошелек и сжимается до нуля
    const animation = coin.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${deltaX * 0.3}px, ${deltaY * 0.4}px) scale(1.1)`, opacity: 0.9, offset: 0.3 },
        { transform: `translate(${deltaX}px, ${deltaY}px) scale(0.2)`, opacity: 0 }
    ], { duration: 700, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' });
    
    animation.onfinish = () => {
        coin.remove();
        // Импульс плашки кошелька при прилете
        $('balance').animate([
            { transform: 'scale(1)' },
            { transform: 'scale(1.1)', color: '#d3fc77' },
            { transform: 'scale(1)' }
        ], { duration: 200 });
    }; 
    
    // Эффект пружинного сжатия печеньки при тапе
    $('cookieButton').animate([
        { transform: 'scale(1)' },
        { transform: 'scale(0.88) rotate(-5deg)' },
        { transform: 'scale(1.03) rotate(3deg)' },
        { transform: 'scale(1)' }
    ], { duration: 200, easing: 'ease-out' });
};

