// Супер-плавный движок iOS 27 Fluid UI для игры ХЛАМ
const FX = {
    // 1. Плавный счетчик цифр баланса (Cubic-Out замедление)
    animateBalance(elementSelector, startValue, endValue, duration = 800) {
        const element = document.querySelector(elementSelector);
        if (!element) return;
        const startTime = performance.now();
        
        function updateNumber(currentTime) {
            const elapsedTime = currentTime - startTime;
            if (elapsedTime >= duration) {
                element.innerText = endValue.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ₮";
                return;
            }
            const progress = 1 - Math.pow(1 - (elapsedTime / duration), 3);
            const currentValue = startValue + (endValue - startValue) * progress;
            element.innerText = currentValue.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ₮";
            requestAnimationFrame(updateNumber);
        }
        requestAnimationFrame(updateNumber);
    },

    // 2. Красивый полет предмета по дуге Apple Arc прямо в кошелек
    flyToWallet(emoji, fromElement, toSelector = '#balance') {
        const fromRect = fromElement.getBoundingClientRect();
        const toElement = document.querySelector(toSelector);
        if (!toElement) return;
        const toRect = toElement.getBoundingClientRect();

        const flyer = document.createElement('div');
        flyer.className = 'ios-flyer';
        flyer.textContent = emoji;
        
        // Начальная позиция
        const startX = fromRect.left + fromRect.width / 2 - 25;
        const startY = fromRect.top + fromRect.height / 2 - 25;
        
        flyer.style.cssText = `
            position: fixed;
            left: ${startX}px;
            top: ${startY}px;
            width: 50px;
            height: 50px;
            font-size: 40px;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            pointer-events: none;
            transition: transform 0.65s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.65s ease;
            filter: drop-shadow(0 8px 16px rgba(0,0,0,0.3));
        `;
        document.body.appendChild(flyer);

        // Расчет смещения
        const deltaX = toRect.left + toRect.width / 4 - startX;
        const deltaY = toRect.top + toRect.height / 2 - startY;

        requestAnimationFrame(() => {
            flyer.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(0.1) rotate(450deg)`;
            flyer.style.opacity = '0';
        });

        // Импульс кошелька при прилете
        setTimeout(() => {
            flyer.remove();
            toElement.animate([
                { transform: 'scale(1)' },
                { transform: 'scale(1.15)', color: '#d3fc77' },
                { transform: 'scale(1)' }
            ], { duration: 300, easing: 'ease-out' });
        }, 650);
    },

    // 3. Эффект взрыва и мягкого вылета предметов из кейса
    popFromBox(containerSelector) {
        const container = document.querySelector(containerSelector);
        if (!container) return;

        // Создаем вспышку жидкого стекла
        const flash = document.createElement('div');
        flash.style.cssText = `
            position: absolute;
            top: 0; left: 0; width: 100%; height: 100%;
            background: radial-gradient(circle, rgba(211,252,119,0.4) 0%, rgba(255,255,255,0) 70%);
            backdrop-filter: blur(4px);
            z-index: 5;
            opacity: 0;
            pointer-events: none;
            transition: opacity 0.3s ease;
        `;
        container.appendChild(flash);

        requestAnimationFrame(() => {
            flash.style.opacity = '1';
            setTimeout(() => { flash.style.opacity = '0'; setTimeout(() => flash.remove(), 300); }, 200);
        });
    }
};
