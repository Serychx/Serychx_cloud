(function() {
    const STORAGE_KEY = 'hlam_player_profile_v2';
    const NICK_COOLDOWN_MS = 12 * 60 * 60 * 1000;
    let currentLbMode = 'rich';

   
    const COUNTRIES = [
        { id: 'RU', name: 'Россия', en: 'Russia', flag: '🇷🇺', code: '+7', len: 10, ph: '666 625 77 58' },
        { id: 'BY', name: 'Беларусь', en: 'Belarus', flag: '🇧🇾', code: '+375', len: 9, ph: '29 666 77 58' },
        { id: 'KZ', name: 'Казахстан', en: 'Kazakhstan', flag: '🇰🇿', code: '+7', len: 10, ph: '701 625 77 58' },
        { id: 'UA', name: 'Украина', en: 'Ukraine', flag: '🇺🇦', code: '+380', len: 9, ph: '67 625 77 58' },
        { id: 'UZ', name: 'Узбекистан', en: 'Uzbekistan', flag: '🇺🇿', code: '+998', len: 9, ph: '90 625 77 58' },
        { id: 'AM', name: 'Армения', en: 'Armenia', flag: '🇦🇲', code: '+374', len: 8, ph: '91 625 775' },
        { id: 'AZ', name: 'Азербайджан', en: 'Azerbaijan', flag: '🇦🇿', code: '+994', len: 9, ph: '50 625 77 58' },
        { id: 'GE', name: 'Грузия', en: 'Georgia', flag: '🇬🇪', code: '+995', len: 9, ph: '555 62 77 58' },
        { id: 'KG', name: 'Кыргызстан', en: 'Kyrgyzstan', flag: '🇰🇬', code: '+996', len: 9, ph: '555 625 775' },
        { id: 'TJ', name: 'Таджикистан', en: 'Tajikistan', flag: '🇹🇯', code: '+992', len: 9, ph: '900 62 77 58' },
        { id: 'MD', name: 'Молдова', en: 'Moldova', flag: '🇲🇩', code: '+373', len: 8, ph: '69 625 775' },
        { id: 'DE', name: 'Германия', en: 'Germany', flag: '🇩🇪', code: '+49', len: 10, ph: '151 6257 7758' },
        { id: 'TR', name: 'Турция', en: 'Turkey', flag: '🇹🇷', code: '+90', len: 10, ph: '532 625 77 58' },
        { id: 'AE', name: 'ОАЭ', en: 'UAE', flag: '🇦🇪', code: '+971', len: 9, ph: '50 625 7758' },
        { id: 'US', name: 'США', en: 'USA', flag: '🇺🇸', code: '+1', len: 10, ph: '202 625 7758' },
        { id: 'GB', name: 'Великобритания', en: 'UK', flag: '🇬🇧', code: '+44', len: 10, ph: '7700 625775' },
        { id: 'FR', name: 'Франция', en: 'France', flag: '🇫🇷', code: '+33', len: 9, ph: '6 62 57 75 80' },
        { id: 'IT', name: 'Италия', en: 'Italy', flag: '🇮🇹', code: '+39', len: 10, ph: '312 625 7758' },
        { id: 'ES', name: 'Испания', en: 'Spain', flag: '🇪🇸', code: '+34', len: 9, ph: '612 62 77 58' },
        { id: 'PL', name: 'Польша', en: 'Poland', flag: '🇵🇱', code: '+48', len: 9, ph: '512 625 775' },
        { id: 'CZ', name: 'Чехия', en: 'Czechia', flag: '🇨🇿', code: '+420', len: 9, ph: '601 625 775' },
        { id: 'EE', name: 'Эстония', en: 'Estonia', flag: '🇪🇪', code: '+372', len: 8, ph: '5123 7758' },
        { id: 'LV', name: 'Латвия', en: 'Latvia', flag: '🇱🇻', code: '+371', len: 8, ph: '2123 7758' },
        { id: 'LT', name: 'Литва', en: 'Lithuania', flag: '🇱🇹', code: '+370', len: 8, ph: '612 37758' },
        { id: 'CN', name: 'Китай', en: 'China', flag: '🇨🇳', code: '+86', len: 11, ph: '138 6257 7758' },
        { id: 'JP', name: 'Япония', en: 'Japan', flag: '🇯🇵', code: '+81', len: 10, ph: '90 6257 7758' },
        { id: 'KR', name: 'Южная Корея', en: 'South Korea', flag: '🇰🇷', code: '+82', len: 10, ph: '10 6257 7758' },
        { id: 'TH', name: 'Таиланд', en: 'Thailand', flag: '🇹🇭', code: '+66', len: 9, ph: '81 625 7758' },
        { id: 'RS', name: 'Сербия', en: 'Serbia', flag: '🇷🇸', code: '+381', len: 9, ph: '60 6257758' },
        { id: 'IL', name: 'Израиль', en: 'Israel', flag: '🇮🇱', code: '+972', len: 9, ph: '50 625 7758' }
    ];


    let profileData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
        nickname: 'Игрок',
        lastNickChange: 0,
        fullName: '',
        email: '',
        countryId: 'RU',
        countryCode: '+7',
        phone: '',
        isHidden: false,
        avatarBase64: ''
    };
    function getCountryObj() {
        return COUNTRIES.find(function(c) { return c.id === profileData.countryId; }) ||
               COUNTRIES.find(function(c) { return c.code === profileData.countryCode; }) ||
               COUNTRIES[0];
    }

    function getAvatarButton() {
        return document.querySelector('header .avatar, .avatar, [data-profile-btn]') ||
               Array.from(document.querySelectorAll('header a, header div, header button')).find(
                   function(el) { return el.children.length === 0 && el.textContent.trim() === 'Х'; }
               );
    }

    function formatGroupedPhone(raw, country) {
        let digits = raw.replace(/\D/g, '');
        if (!digits) return '';
        if (country.code === '+7' && digits.length === 11 && (digits[0] === '7' || digits[0] === '8')) {
            digits = digits.slice(1);
        }
        digits = digits.slice(0, country.len);
        if (country.len === 10) {
            return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 8), digits.slice(8, 10)].filter(Boolean).join(' ');
        } else if (country.len === 9) {
            return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)].filter(Boolean).join(' ');
        } else if (country.len === 8) {
            return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 8)].filter(Boolean).join(' ');
        }
        return [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7, 11)].filter(Boolean).join(' ');
    }

    function renderCountryList(filter) {
        if (filter === undefined) filter = '';
        const container = document.getElementById('countryListContainer');
        if (!container) return;
        const q = filter.trim().toLowerCase();
        const filtered = COUNTRIES.filter(function(c) {
            return c.name.toLowerCase().includes(q) || c.en.toLowerCase().includes(q) || c.code.includes(q);
        });
        const activeCountry = getCountryObj();
        container.innerHTML = '';
        if (!filtered.length) {
            const empty = document.createElement('div');
            empty.style.cssText = 'padding:10px;font-size:12px;color:var(--muted);text-align:center;';
            empty.textContent = 'Регион не найден';
            container.appendChild(empty);
            return;
        }
        filtered.forEach(function(c) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'hlam-country-item' + (c.id === activeCountry.id ? ' active' : '');
            btn.setAttribute('data-country-id', c.id);
            const left = document.createElement('span');
            left.className = 'hlam-country-item-left';
            left.textContent = c.flag + ' ' + c.name;
            const codeSpan = document.createElement('span');
            codeSpan.className = 'hlam-country-item-code';
            codeSpan.textContent = c.code;
            btn.appendChild(left);
            btn.appendChild(codeSpan);
            container.appendChild(btn);
        });
    }

    function toggleCountryDropdown(forceState) {
        const dd = document.getElementById('countryDropdown');
        const search = document.getElementById('countrySearchInput');
        if (!dd) return;
        const willOpen = typeof forceState === 'boolean' ? forceState : dd.style.display === 'none';
        dd.style.display = willOpen ? 'block' : 'none';
        if (willOpen && search) {
            search.value = '';
            renderCountryList('');
            setTimeout(function() { search.focus(); }, 20);
        }
    }

    async function loadLeaderboardUI() {
        const box = document.getElementById('leaderboardListContainer');
        if (!box) return;

        document.querySelectorAll('[data-lb-mode]').forEach(function(btn) {
            btn.classList.toggle('active', btn.getAttribute('data-lb-mode') === currentLbMode);
        });

        if (!window.HlamCloud || typeof window.HlamCloud.getPlayersList !== 'function') {
            box.textContent = 'Облако не подключено';
            return;
        }
        box.innerHTML = '';
        const loading = document.createElement('div');
        loading.className = 'hlam-muted-text';
        loading.style.cssText = 'text-align:center;padding:24px 0;';
        loading.textContent = 'Загрузка списка...';
        box.appendChild(loading);

        await window.HlamCloud.sync();
        const limit = currentLbMode === 'members' ? 50 : 25;
        const list = await window.HlamCloud.getPlayersList(currentLbMode, limit);
        const myId = window.HlamCloud.getMyId();
        box.innerHTML = '';

        if (!list.length) {
            const empty = document.createElement('div');
            empty.className = 'hlam-muted-text';
            empty.style.cssText = 'text-align:center;padding:24px 0;';
            empty.textContent = 'Список пока пуст';
            box.appendChild(empty);
            return;
        }

        list.forEach(function(p, idx) {
            const row = document.createElement('div');
            row.className = 'hlam-lb-item' + (p.player_id === myId ? ' is-me' : '');

            const left = document.createElement('div');
            left.className = 'hlam-lb-left';

            const rank = document.createElement('div');
            if (currentLbMode === 'members') {
                rank.className = 'hlam-lb-rank';
                rank.textContent = '•';
            } else {
                rank.className = 'hlam-lb-rank' + (idx < 3 ? ' top-' + (idx + 1) : '');
                rank.textContent = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : '#' + (idx + 1)));
            }

            const ava = document.createElement('div');
            ava.className = 'hlam-lb-avatar';
            if (p.avatar_base64) {
                const img = document.createElement('img');
                img.src = p.avatar_base64;
                ava.appendChild(img);
            } else {
                ava.textContent = (p.nickname || 'Х').slice(0, 1).toUpperCase();
            }

            const info = document.createElement('div');
            info.className = 'hlam-lb-info';
            const nick = document.createElement('div');
            nick.className = 'hlam-lb-nick';
            nick.textContent = (p.nickname || 'Игрок') + (p.player_id === myId ? ' (Вы)' : '');

            const sub = document.createElement('div');
            sub.className = 'hlam-lb-sub';
            if (currentLbMode === 'items') {
                sub.textContent = 'Баланс: ' + Number(p.balance || 0).toLocaleString('ru-RU') + ' Ŧ';
            } else if (currentLbMode === 'members') {
                const dateStr = p.updated_at ? new Date(p.updated_at).toLocaleDateString('ru-RU') : 'Недавно';
                sub.textContent = 'В сети: ' + dateStr + ' · Предметов: ' + (p.inventory_count || 0);
            } else {
                sub.textContent = 'Предметов: ' + (p.inventory_count || 0);
            }

            info.appendChild(nick);
            info.appendChild(sub);
            left.appendChild(rank);
            left.appendChild(ava);
            left.appendChild(info);

            const rightVal = document.createElement('div');
            rightVal.className = 'hlam-lb-balance';
            if (currentLbMode === 'items') {
                rightVal.textContent = (p.inventory_count || 0) + ' шт.';
            } else {
                rightVal.textContent = Number(p.balance || 0).toLocaleString('ru-RU') + ' Ŧ';
            }

            row.appendChild(left);
            row.appendChild(rightVal);
            box.appendChild(row);
        });
    }
    function openProfilePage() {
        const profileSection = document.getElementById('tab-profile');
        if (!profileSection) return;
        document.querySelectorAll('main > section, main > div').forEach(function(sec) {
            if (sec.id !== 'tab-profile') sec.style.setProperty('display', 'none', 'important');
        });
        document.querySelectorAll('header nav .nav, nav button, nav a').forEach(function(btn) {
            btn.classList.remove('active');
        });
        profileSection.style.setProperty('display', 'block', 'important');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        syncUI();
        loadLeaderboardUI();
    }

    function closeProfilePage() {
        toggleCountryDropdown(false);
        const profileSection = document.getElementById('tab-profile');
        if (!profileSection || profileSection.style.display === 'none') return;
        profileSection.style.setProperty('display', 'none', 'important');
        document.querySelectorAll('main > section, main > div').forEach(function(sec) {
            if (sec.id !== 'tab-profile') sec.style.removeProperty('display');
        });
    }

    function showStatus(message, isError) {
        const saveToast = document.getElementById('profileSaveToast');
        if (!saveToast) return;
        saveToast.textContent = '● ' + message; 
        saveToast.style.color = isError ? '#ff8c82' : 'var(--lime)';
        setTimeout(function() {
            saveToast.textContent = '● Сохраняется в базу данных';
            saveToast.style.color = 'var(--lime)';
        }, 3000);
    }

    function persistProfile(message) {
        if (!message) message = 'Сохранено';
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profileData));
        syncUI();
        showStatus(message, false);
        if (window.HlamCloud) {
            setTimeout(function() { loadLeaderboardUI(); }, 400);
        }
    }

    function isValidEmail(email) {
        return !email || /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(email);
    }

    function isValidPhone(digits, country) {
        return !digits || digits.replace(/\D/g, '').length === country.len;
    }

    function maskEmail(email) {
        if (!email || !email.includes('@')) return 'Не указана';
        const parts = email.split('@');
        return parts[0].slice(0, 2) + '***@' + parts[1];
    }

    function maskPhone(phone, country) {
        if (!phone) return 'Не указан';
        const digits = phone.replace(/\D/g, '');
        return digits.length < 4 ? '***' : country.code + ' *** *** ** ' + digits.slice(-2);
    }

    function syncHeaderAvatar() {
        const avatarTrigger = getAvatarButton();
        if (!avatarTrigger) return;
        avatarTrigger.setAttribute('data-profile-btn', 'true');
        avatarTrigger.style.display = 'grid';
        avatarTrigger.style.overflow = 'hidden';
        avatarTrigger.style.padding = '0';
        avatarTrigger.style.cursor = 'pointer';
        avatarTrigger.innerHTML = '';
        if (profileData.avatarBase64) {
            const img = document.createElement('img');
            img.src = profileData.avatarBase64;
            img.className = 'header-avatar-img';
            img.alt = 'Аватар';
            avatarTrigger.appendChild(img);
        } else {
            avatarTrigger.textContent = 'Х';
        }
    }
    function syncUI() {
        const avatarPreview = document.getElementById('profileAvatarPreview');
        const avatarFallback = document.getElementById('profileAvatarFallback');
        const removeAvatarBtn = document.getElementById('removeAvatarBtn');
        if (avatarPreview && avatarFallback && removeAvatarBtn) {
            if (profileData.avatarBase64) {
                avatarPreview.src = profileData.avatarBase64;
                avatarPreview.style.display = 'block';
                avatarFallback.style.display = 'none';
                removeAvatarBtn.style.display = 'inline-block';
            } else {
                avatarPreview.src = '';
                avatarPreview.style.display = 'none';
                avatarFallback.style.display = 'block';
                removeAvatarBtn.style.display = 'none';
            }
        }

        const nickInput = document.getElementById('playerNickInput');
        const fullNameInput = document.getElementById('playerFullNameInput');
        const emailInput = document.getElementById('playerEmailInput');
        const phoneInput = document.getElementById('playerPhoneInput');
        const flagEl = document.getElementById('selectedCountryFlag');
        const codeEl = document.getElementById('selectedCountryCode');
        const phoneWrapper = document.getElementById('phoneInputWrapper');
        const maskedEmailEl = document.getElementById('maskedEmailDisplay');
        const maskedPhoneEl = document.getElementById('maskedPhoneDisplay');
        const eyeIcon = document.getElementById('eyeIcon');
        const eyeText = document.getElementById('eyeText');
        const saveNickBtn = document.getElementById('saveNickBtn');
        const nickTimerEl = document.getElementById('nickCooldownTimer');
        const country = getCountryObj();

        if (nickInput) nickInput.value = profileData.nickname || '';
        if (fullNameInput) fullNameInput.value = profileData.fullName || '';
        if (emailInput) emailInput.value = profileData.email || '';
        if (flagEl) flagEl.textContent = country.flag;
        if (codeEl) codeEl.textContent = country.code;
        if (phoneInput) {
            phoneInput.placeholder = country.ph;
            phoneInput.value = profileData.phone ? formatGroupedPhone(profileData.phone, country) : '';
        }

        if (emailInput && phoneWrapper && maskedEmailEl && maskedPhoneEl && eyeIcon && eyeText) {
            if (profileData.isHidden) {
                eyeIcon.textContent = '🙈';
                eyeText.textContent = 'Показать';
                emailInput.style.display = 'none';
                phoneWrapper.style.display = 'none';
                toggleCountryDropdown(false);
                maskedEmailEl.style.display = 'block';
                maskedPhoneEl.style.display = 'block';
                maskedEmailEl.textContent = maskEmail(profileData.email);
                maskedPhoneEl.textContent = maskPhone(profileData.phone, country);
            } else {
                eyeIcon.textContent = '👁️';
                eyeText.textContent = 'Скрыть';
                emailInput.style.display = 'block';
                phoneWrapper.style.display = 'flex';
                maskedEmailEl.style.display = 'none';
                maskedPhoneEl.style.display = 'none';
            }
        }

        if (nickInput && saveNickBtn && nickTimerEl) {
            const diff = Date.now() - profileData.lastNickChange;
            if (profileData.lastNickChange > 0 && diff < NICK_COOLDOWN_MS) {
                const leftMs = NICK_COOLDOWN_MS - diff;
                const hours = Math.floor(leftMs / (1000 * 60 * 60));
                const mins = Math.floor((leftMs % (1000 * 60 * 60)) / (1000 * 60));
                nickTimerEl.textContent = 'Смена через ' + hours + 'ч ' + mins + 'м';
                nickInput.disabled = true;
                saveNickBtn.disabled = true;
            } else {
                nickTimerEl.textContent = 'Смена доступна';
                nickInput.disabled = false;
                saveNickBtn.disabled = false;
            }
        }

        syncHeaderAvatar();
    }

    function compressAndSaveImage(file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                canvas.width = 200;
                canvas.height = 200;
                const ctx = canvas.getContext('2d');
                const minSide = Math.min(img.width, img.height);
                ctx.drawImage(img, (img.width - minSide) / 2, (img.height - minSide) / 2, minSide, minSide, 0, 0, 200, 200);
                profileData.avatarBase64 = canvas.toDataURL('image/jpeg', 0.82);
                persistProfile('Фото загружено');
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }

    document.addEventListener('input', function(e) {
        if (e.target && e.target.id === 'playerPhoneInput') {
            e.target.value = formatGroupedPhone(e.target.value, getCountryObj());
        }
        if (e.target && e.target.id === 'countrySearchInput') {
            renderCountryList(e.target.value);
        }
    });

    document.addEventListener('change', function(e) {
        if (e.target && e.target.id === 'avatarGalleryInput') {
            const file = e.target.files[0];
            if (file) compressAndSaveImage(file);
        }
    });

    document.addEventListener('click', function(e) {
        const avatarBtn = getAvatarButton();
        if (avatarBtn && (e.target === avatarBtn || avatarBtn.contains(e.target))) {
            e.preventDefault();
            e.stopPropagation();
            openProfilePage();
            return;
        }
        if (e.target.closest('header nav .nav, nav button, nav a')) {
            closeProfilePage();
            return;
        }
        const lbTabBtn = e.target.closest('[data-lb-mode]');
        if (lbTabBtn) {
            currentLbMode = lbTabBtn.getAttribute('data-lb-mode');
            loadLeaderboardUI();
            return;
        }
        if (e.target.closest('#refreshLeaderboardBtn')) {
            loadLeaderboardUI();
            return;
        }
        if (e.target.closest('#countryPickerBtn')) {
            e.preventDefault();
            toggleCountryDropdown();
            return;
        }
        const countryItem = e.target.closest('[data-country-id]');
        if (countryItem) {
            const cid = countryItem.getAttribute('data-country-id');
            const found = COUNTRIES.find(function(c) { return c.id === cid; });
            if (found) {
                profileData.countryId = found.id;
                profileData.countryCode = found.code;
                const phoneInput = document.getElementById('playerPhoneInput');
                const flagEl = document.getElementById('selectedCountryFlag');
                const codeEl = document.getElementById('selectedCountryCode');
                if (flagEl) flagEl.textContent = found.flag;
                if (codeEl) codeEl.textContent = found.code;
                if (phoneInput) {
                    phoneInput.placeholder = found.ph;
                    phoneInput.value = formatGroupedPhone(phoneInput.value, found);
                    phoneInput.focus();
                }
            }
            toggleCountryDropdown(false);
            return;
        }
        if (!e.target.closest('#countryDropdown') && !e.target.closest('#countryPickerBtn')) {
            toggleCountryDropdown(false);
        }
        if (e.target.closest('#triggerGalleryBtn')) {
            const galleryInput = document.getElementById('avatarGalleryInput');
            if (galleryInput) galleryInput.click();
        }
        if (e.target.closest('#removeAvatarBtn')) {
            profileData.avatarBase64 = '';
            const galleryInput = document.getElementById('avatarGalleryInput');
            if (galleryInput) galleryInput.value = '';
            persistProfile('Фото удалено');
        }
        if (e.target.closest('#saveNickBtn')) {
            const nickInput = document.getElementById('playerNickInput');
            const newNick = nickInput ? nickInput.value.trim() : '';
            if (!newNick || newNick === profileData.nickname) return;
            profileData.nickname = newNick;
            profileData.lastNickChange = Date.now();
            persistProfile('Никнейм обновлен (следующий через 12ч)');
        }
        if (e.target.closest('#togglePrivacyBtn')) {
            profileData.isHidden = !profileData.isHidden;
            persistProfile(profileData.isHidden ? 'Контакты скрыты' : 'Контакты открыты');
        }
        if (e.target.closest('#saveGeneralProfileBtn')) {
            const fullNameInput = document.getElementById('playerFullNameInput');
            const emailInput = document.getElementById('playerEmailInput');
            const phoneInput = document.getElementById('playerPhoneInput');
            const phoneWrapper = document.getElementById('phoneInputWrapper');
            const country = getCountryObj();

            if (!profileData.isHidden) {
                const emailVal = emailInput ? emailInput.value.trim() : '';
                const phoneVal = phoneInput ? phoneInput.value.trim() : '';
                if (!isValidEmail(emailVal)) {
                    if (emailInput) emailInput.style.borderColor = '#ff8c82';
                    showStatus('Некорректная почта (пример: name@mail.ru)', true);
                    return;
                }
                if (emailInput) emailInput.style.borderColor = 'var(--line)';
                if (!isValidPhone(phoneVal, country)) {
                    if (phoneWrapper) phoneWrapper.style.borderColor = '#ff8c82';
                showStatus('Введите ' + country.len + ' цифр для региона ' + country.name, true);
                return;
            }
            if (phoneWrapper) phoneWrapper.style.borderColor = 'var(--line)';

            if (newNick && newNick !== profileData.nickname && (!nickInput || !nickInput.disabled)) {
                profileData.nickname = newNick;
                profileData.lastNickChange = Date.now();
            }

            if (fullNameInput) profileData.fullName = fullNameInput.value.trim();
            profileData.email = emailVal;
            profileData.phone = phoneVal.replace(/\D/g, '');
            isEditMode = false;
            persistProfile('Сохранено');
        }
        }
    }, true);
    function initProfileBoot() {
        syncUI();
        setTimeout(syncUI, 250);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initProfileBoot);
    } else {
        initProfileBoot();
    }
})();
