const UpgradeRules = {
  chance(source, target) { return target[2] > source[2] ? 0.8 * source[2] / target[2] : 0; },
  fee(source) { return Math.min(9, 3 + Math.floor(Math.log2(Math.max(1, source[2])))); },
  angle(chance, success, position) {
    const edge = chance * 360;
    // Land inside the selected zone, never on its ambiguous boundary.
    const t = .12 + .76 * Math.max(0, Math.min(1, position));
    return success ? edge * t : edge + (360 - edge) * t;
  },
  locked(state, id) { return state.upgrade?.source.id === id && ['spinning', 'failed', 'rolling'].includes(state.upgrade.phase); },
  start(state, id, target, roll) {
    if (state.upgrade || state.pending) return false;
    const source = state.inventory.find(x => x.id === id);
    if (!source || !this.chance(source.item, target)) return false;
    const chance = this.chance(source.item, target), success = roll < chance;
    const position = success ? roll / chance : (roll - chance) / (1 - chance);
    state.upgrade = { source: { id: source.id, item: [...source.item] }, target, phase: 'spinning', success, angle: this.angle(chance, success, position), fee: this.fee(source.item) };
    return true;
  },
  finish(state) {
    const u = state.upgrade;
    if (!u || u.phase !== 'spinning') return false;
    if (u.success) { const slot = state.inventory.find(x => x.id === u.source.id); if (slot) slot.item = u.target; u.phase = 'won'; }
    else u.phase = 'failed';
    return true;
  },
  rescue(state, roll) {
    const u = state.upgrade;
    if (!u || u.phase !== 'failed' || state.balance < u.fee) return false;
    state.balance -= u.fee; u.die = Math.floor(roll * 21) + 1; u.phase = 'rolling'; return true;
  },
  finishRescue(state) {
    const u = state.upgrade; if (!u || u.phase !== 'rolling') return false;
    u.phase = u.die >= 15 ? 'saved' : 'lost';
    if (u.phase === 'lost') state.inventory = state.inventory.filter(x => x.id !== u.source.id);
    return true;
  },
  decline(state) {
    const u = state.upgrade; if (!u || u.phase !== 'failed') return false;
    state.inventory = state.inventory.filter(x => x.id !== u.source.id); u.phase = 'lost'; return true;
  }
};
if (typeof module !== 'undefined') module.exports = UpgradeRules;
