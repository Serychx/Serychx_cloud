// STATE
let balance = 0.00;
let inventory = [];

// GAME DATA (Market Items with requested pricing variation)
const marketItems = [
    { id: 'item_1', name: 'Шаурма Премиум', icon: '🌯', price: 15.50, desc: 'Немного дороже обычной, зато сочная!' },
    { id: 'item_2', name: 'Старый Носок', icon: '🧦', price: 0.40, desc: 'Дешевле грязи, идеальное вложение.' },
    { id: 'item_3', name: 'Кофе на вынос', icon: '☕', price: 8.90, desc: 'По цене центральных кофеен.' },
    { id: 'item_4', name: 'Золотые Часы', icon: '⌚', price: 299.00, desc: 'Премиум люкс с огромной наценкой.' },
    { id: 'item_5', name: 'Бабушкин Свитер', icon: '🧶', price: 24.00, desc: 'Греет душу, сделано с любовью.' }
];

// ITEMS FOR CASES DROPS
const itemsPool = [
    { name: 'Простой Карандаш', icon: '✏️', rarity: 'common', color: '#94a3b8' },
    { name: 'Пластиковая Вилка', icon: '🍴', rarity: 'common', color: '#94a3b8' },
    { name: 'Стильный Брелок', icon: '🔑', rarity: 'rare', color: '#3b82f6' },
    { name: 'Крутые Очки', icon: '🕶️', rarity: 'rare', color: '#3b82f6' },
    { name: 'Игровой Геймпад', icon: '🎮', rarity: 'epic', color: '#a855f7' },
    { name: 'Смартфон X', icon: '📱', rarity: 'epic', color: '#a855f7' },
    { name: 'Корона Императора', icon: '👑', rarity: 'legendary', color: '#f59e0b' },
    { name: 'Золотой Слиток', icon: '🪙', rarity: 'legendary', color: '#f59e0b' }
];

// CASES DATA
const casesData = [
    { id: 'case_1', name: 'Обычный Кейс', icon: '📦', price: 5.00 },
    { id: 'case_2', name: 'Эпический Кейс', icon: '🧳', price: 25.00 }
];

// DOM ELEMENTS
const balanceEl = document.getElementById('balance');
const balanceWrapper = document.querySelector('.balance-value-wrapper');
const clickBtn = document.getElementById('click-btn');
const clickArea = document.querySelector('.click-area');
const marketList = document.getElementById('market-list');
const casesList = document.getElementById('cases-list');
const inventoryList = document.getElementById('inventory-list');
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

// MODAL ELEMENTS
const caseModal = document.getElementById('case-modal');
const rouletteInner = document.getElementById('roulette-inner');
const modalCaseTitle = document.getElementById('modal-case-title');
const rewardDisplay = document.getElementById('reward-display');
const closeModalBtn = document.getElementById('close-modal-btn');

// INITIALIZE
function init() {
    renderMarket();
    renderCases();
    renderInventory();
    setupTabs();
    
    // TUGRIK CLICK CLICK
    clickBtn.addEventListener('click', (e) => {
        // Increase Balance
        balance += 0.10;
        updateBalanceUI();
        
        // Visual text animation (+0.10) flying toward balance
        createFloatingText(e);
    });

    closeModalBtn.addEventListener('click', () => {
        caseModal.classList.remove('active');
        rewardDisplay.classList.remove('show');
    });
}

function updateBalanceUI() {
    balanceEl.textContent = balance.toFixed(2);
    // Micro-animation for overall balance increase
    balanceWrapper.classList.add('bump');
    setTimeout(() => balanceWrapper.classList.remove('bump'), 100);
    
    // Update disabled state for items dynamically
    updateButtonsState();
}

function updateButtonsState() {
    // Market buttons
    marketItems.forEach(item => {
        const btn = document.getElementById(`btn-${item.id}`);
        if(btn) btn.disabled = balance < item.price;
    });
    // Cases buttons
    casesData.forEach(c => {
        const btn = document.getElementById(`btn-${c.id}`);
        if(btn) btn.disabled = balance < c.price;
    });
}

// FLYING ANIMATION LOGIC
function createFloatingText(e) {
    const text = document.createElement('div');
    text.className = 'floating-text';
    text.textContent = '+0.10';
    
    // Coordinates relative to click area container
    const rect = clickArea.getBoundingClientRect();
    let x, y;
    if (e.clientX && e.clientY) {
        x = e.clientX - rect.left;
        y = e.clientY - rect.top;
    } else {
        x = rect.width / 2;
        y = rect.height / 2;
    }
    
    text.style.left = `${x}px`;
    text.style.top = `${y}px`;
    
    // Calculate vector towards balance header at the top top
    const balanceRect = balanceWrapper.getBoundingClientRect();
    const currentAbsoluteX = rect.left + x;
    const currentAbsoluteY = rect.top + y;
    
    const targetX = balanceRect.left + (balanceRect.width / 2) - currentAbsoluteX;
    const targetY = balanceRect.top + (balanceRect.height / 2) - currentAbsoluteY;
    
    text.style.setProperty('--target-x', `${targetX}px`);
    text.style.setProperty('--target-y', `${targetY}px`);
    
    clickArea.appendChild(text);
    
    // Clean up
    setTimeout(() => {
        text.remove();
    }, 800);
}

// RENDER CODES
function renderMarket() {
    marketList.innerHTML = marketItems.map(item => `
        <div class="card-item">
            <div class="card-info">
                <div class="card-icon">${item.icon}</div>
                <div class="card-meta">
                    <span class="card-name">${item.name}</span>
                    <span class="card-desc">${item.desc}</span>
                </div>
            </div>
            <div class="card-info" style="gap: 12px;">
                <span class="price-tag">${item.price.toFixed(2)} ₮</span>
                <button class="action-btn" id="btn-${item.id}" onclick="buyMarketItem('${item.id}')" disabled>Купить</button>
            </div>
        </div>
    `).join('');
}

function renderCases() {
    casesList.innerHTML = casesData.map(c => `
        <div class="card-item">
            <div class="card-info">
                <div class="card-icon">${c.icon}</div>
                <div class="card-meta">
                    <span class="card-name">${c.name}</span>
                    <span class="card-desc">Испытай удачу и выиграй лут!</span>
                </div>
            </div>
            <div class="card-info" style="gap: 12px;">
                <span class="price-tag">${c.price.toFixed(2)} ₮</span>
                <button class="action-btn" id="btn-${c.id}" style="background: linear-gradient(135deg, #a855f7 0%, #7e22ce 100%);" onclick="openCase('${c.id}')" disabled>Открыть</button>
            </div>
        </div>
    `).join('');
}

function renderInventory() {
    if (inventory.length === 0) {
        inventoryList.innerHTML = `<p class="empty-msg">Здесь пока пусто. Купите что-нибудь на рынке или откройте кейс!</p>`;
        return;
    }
    
    inventoryList.innerHTML = inventory.map(item => `
        <div class="card-item rarity-${item.rarity || 'common'}">
            <div class="card-info">
                <div class="card-icon">${item.icon}</div>
                <div class="card-meta">
                    <span class="card-name">${item.name}</span>
                    <span class="card-desc">${item.rarity ? `Редкость: ${item.rarity}` : 'Товар с рынка'}</span>
                </div>
            </div>
            <span class="card-desc">х1</span>
        </div>
    `).join('');
}

// INTERACTIONS
window.buyMarketItem = function(id) {
    const item = marketItems.find(i => i.id === id);
    if (item && balance >= item.price) {
        balance -= item.price;
        inventory.push({ name: item.name, icon: item.icon, rarity: 'common' });
        updateBalanceUI();
        renderInventory();
    }
};

window.openCase = function(id) {
    const c = casesData.find(i => i.id === id);
    if (!c || balance < c.price) return;

    balance -= c.price;
    updateBalanceUI();

    // Prepare Roulette Content
    modalCaseTitle.textContent = `Открытие: ${c.name}`;
    closeModalBtn.style.display = 'none';
    caseModal.classList.add('active');

    // Generate random items strip for roulette effect
    const rouletteItemsCount = 30;
    let rouletteHTML = '';
    const itemsStrip = [];
    
    for (let i = 0; i < rouletteItemsCount; i++) {
        // Filter pool slightly based on case types
        let selectionPool = itemsPool;
        if (id === 'case_2') {
            selectionPool = itemsPool.filter(item => item.rarity !== 'common');
        }
        const randItem = selectionPool[Math.floor(Math.random() * selectionPool.length)];
        itemsStrip.push(randItem);
        
        rouletteHTML += `
            <div class="roulette-item" style="border-bottom: 4px solid ${randItem.color}">
                <span>${randItem.icon}</span>
            </div>
        `;
    }
    
    rouletteInner.innerHTML = rouletteHTML;
    rouletteInner.style.transition = 'none';
    rouletteInner.style.transform = 'translateX(0px)';

    // Choose target winning item (index 24 out of 30)
    const winIndex = 24;
    const winnerItem = itemsStrip[winIndex];

    // Force layout reflow
    rouletteInner.offsetHeight;

    // Smooth scroll animation
    const itemWidth = 90; // 80px width + 10px margin
    const containerWidth = document.querySelector('.roulette-container').offsetWidth;
    const finalShift = (winIndex * itemWidth) - (containerWidth / 2) + (itemWidth / 2);

    rouletteInner.style.transition = 'transform 4s cubic-bezier(0.1, 1, 0.1, 1)';
    rouletteInner.style.transform = `translateX(-${finalShift}px)`;

    // Handle end of roulette animation
    setTimeout(() => {
        // Add to inventory
        inventory.push(winnerItem);
        renderInventory();

        // Show reward display nicely
        rewardDisplay.innerHTML = `
            <div class="reward-icon">${winnerItem.icon}</div>
            <div class="reward-name" style="color: ${winnerItem.color}">${winnerItem.name}</div>
            <div class="reward-rarity" style="color: ${winnerItem.color}">${winnerItem.rarity}</div>
        `;
        rewardDisplay.classList.add('show');
        closeModalBtn.style.display = 'block';
    }, 4100);
};

// TAB SWITCHES
function setupTabs() {
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));

            btn.classList.add('active');
            const target = btn.getAttribute('data-tab');
            document.getElementById(target).classList.add('active');
        });
    });
}

// START IT UP
document.addEventListener('DOMContentLoaded', init);
