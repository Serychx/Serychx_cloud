(function() {
    const SUPABASE_URL = 'https://sijzlmbdxvuyuazskxmx.supabase.co';
    const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNpanpsbWJkeHZ1eXVhenNreG14Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY1NjAwMTUsImV4cCI6MjExMjEzNjAxNX0._hy6YMKxgJMd_FphNL0-ZlFKoAed__NIIWvsPaP3GNY';

        if (!window.supabase || !SUPABASE_KEY) return;

    const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

    let deviceId = localStorage.getItem('hlam_device_uid');
    if (!deviceId) {
        deviceId = 'user_' + Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
        localStorage.setItem('hlam_device_uid', deviceId);
    }

    async function syncPlayerToCloud() {
        try {
            const profile = JSON.parse(localStorage.getItem('hlam_player_profile_v2')) || {};
            const game = JSON.parse(localStorage.getItem('hlam-game-v1')) || {};

            const payload = {
                player_id: deviceId,
                nickname: profile.nickname || 'Игрок',
                full_name: profile.fullName || '',
                email: profile.email || '',
                phone: profile.phone ? (profile.countryCode || '+7') + profile.phone : '',
                avatar_base64: profile.avatarBase64 || '',
                balance: Number(game.balance) || 0,
                inventory_count: Array.isArray(game.inventory) ? game.inventory.length : 0,
                updated_at: new Date().toISOString()
            };

            await db.from('players').upsert(payload, { onConflict: 'player_id' });
        } catch (err) {
            console.warn('Ошибка облака:', err);
        }
    }

    async function getPlayersList(mode, limit) {
        if (!mode) mode = 'rich';
        if (!limit) limit = 25;
        let query = db
            .from('players')
            .select('player_id, nickname, avatar_base64, balance, inventory_count, updated_at')
            .limit(limit);

        if (mode === 'rich') {
            query = query.order('balance', { ascending: false });
        } else if (mode === 'items') {
            query = query.order('inventory_count', { ascending: false });
        } else {
            query = query.order('updated_at', { ascending: false });
        }

        const res = await query;
        return res.error ? [] : res.data;
    }

    window.HlamCloud = {
        sync: syncPlayerToCloud,
        getPlayersList: getPlayersList,
        getMyId: function() { return deviceId; }
    };

    document.addEventListener('click', function(e) {
        if (e.target.closest('#saveGeneralProfileBtn, #removeAvatarBtn, #sellBtn, #sellAll')) {
            setTimeout(syncPlayerToCloud, 300);
        }
    });

    setInterval(syncPlayerToCloud, 30000);
    setTimeout(syncPlayerToCloud, 1500);
})();
