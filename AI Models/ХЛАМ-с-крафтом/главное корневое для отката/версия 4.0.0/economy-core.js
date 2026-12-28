const Economy = {
  money(value) { return Math.round((value + Number.EPSILON) * 100) / 100; },
  credit(state, value) { state.balance = this.money(state.balance + value); },
  click(state) { this.credit(state, .10); state.cookieClicks = (state.cookieClicks || 0) + 1; },
  open(state, caseIndex, caseData, count, draw, id) {
    if (state.pending || !Number.isInteger(count) || count < 1 || count > 10) return false;
    const cost = this.money(caseData.price * count); if (this.money(state.balance) < cost) return false;
    const results = Array.from({ length: count }, () => ({ id: id(), item: draw(caseData) }));
    this.credit(state, -cost); state.opened = (state.opened || 0) + count;
    state.pending = { caseIndex, item: results[0].item, results, total: count, cost }; return true;
  },
  settle(state, ids, keep, id) {
    if (!state.pending?.results) return [];
    const picked = state.pending.results.filter(x => ids.includes(x.id)); if (!picked.length) return [];
    if (keep) state.inventory.push(...picked.map(x => ({ id: id(), item: x.item })));
    else this.credit(state, picked.reduce((sum, x) => sum + x.item[2], 0));
    state.pending.results = state.pending.results.filter(x => !ids.includes(x.id));
    if (!state.pending.results.length) state.pending = null;
    else state.pending.item = state.pending.results[0].item;
    return picked;
  },
  trade(state, offerId, now, locked, id) {
    const offer = state.market?.offers.find(x => x.id === offerId);
    if (!offer || offer.done || offer.expiresAt <= now) return { error: 'Предложение уже закрыто.' };
    if (offer.side === 'sell') {
      if (this.money(state.balance) < offer.price) return { error: 'Не хватает тугриков.' };
      this.credit(state, -offer.price); state.inventory.push({ id: id(), item: offer.item });
    } else {
      const index = state.inventory.findIndex(x => x.item[1] === offer.item[1] && !locked(state, x.id));
      if (index < 0) return { error: 'Нет свободного предмета для продажи.' };
      state.inventory.splice(index, 1); this.credit(state, offer.price);
    }
    offer.done = true; state.market.trades = (state.market.trades || 0) + 1; return { offer };
  },
  makeOffer(slot, catalog, inventory, now, rng, id) {
    const names = ['Баночник Борис', 'Мадам Пыль', 'Гаражный Гена', 'Тётя Искра', 'Профессор Хлам', 'Носочный Барон', 'Ретро Рита', 'Старьёвщик Семён', 'Жестянка Жанна', 'Капитан Чердак', 'Алхимик Аркадий', 'Космическая Кира', 'Пират Платон', 'Механик Мила', 'Архивариус Ася', 'Полярник Пётр', 'Драконовед Денис', 'Портовая Полина'];
    const side = slot % 2 === 0 ? 'sell' : 'buy';
    const affordable = catalog.filter(x => x[2] <= 40);
    const pool = side === 'buy' && inventory.length && rng() < .7 ? inventory.map(x => x.item) : slot % 8 === 0 && affordable.length ? affordable : catalog;
    const item = pool[Math.floor(rng() * pool.length)];
    const price = this.money(Math.max(.01, item[2] * (.7 + rng() * .8)));
    const duration = (45 + Math.floor(rng() * 136)) * 1000;
    return { id: id(), slot, bot: names[Math.floor(rng() * names.length)], side, item, price, expiresAt: now + duration, duration, done: false };
  },
  refresh(state, catalog, now, rng, id, locked) {
    state.market ??= { offers: [], trades: 0 }; let changed = false;
    for (let slot = 0; slot < 32; slot++) {
      const i = state.market.offers.findIndex(x => x.slot === slot), existing = state.market.offers[i];
      if (existing && existing.expiresAt > now) continue;
      const offer = this.makeOffer(slot, catalog, state.inventory.filter(x => !locked(state, x.id)), now, rng, id);
      if (i < 0) state.market.offers.push(offer); else state.market.offers[i] = offer; changed = true;
    } return changed;
  }
};
if (typeof module !== 'undefined') module.exports = Economy;

