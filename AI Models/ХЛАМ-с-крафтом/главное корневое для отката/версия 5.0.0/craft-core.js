const CraftRules = {
  scrap: ['✂️', 'Обрывок', .25, 0, 0],
  recipes(catalog) {
    const byName = new Map([...catalog, this.scrap].map(x => [x[1], x]));
    const list = [
      ['Клочок бумаги', [['Обрывок', 3]]],
      ['Пустая банка', [['Обрывок', 7]]],
      ['Одинокий носок', [['Клочок бумаги', 1], ['Пустая банка', 1]]],
      ['Ржавый болт', [['Пустая банка', 2]]],
      ['Дырявый кед', [['Одинокий носок', 1], ['Пустая банка', 1]]],
      ['Рабочая перчатка', [['Ржавый болт', 2], ['Клочок бумаги', 1]]],
      ['Счастливая монетка', [['Дырявый кед', 2]]],
      ['Огарок свечи', [['Счастливая монетка', 1], ['Одинокий носок', 1]]],
      ['Ключ без хозяина', [['Рабочая перчатка', 2]]],
      ['Резиновый друг', [['Ключ без хозяина', 1], ['Рабочая перчатка', 1]]],
      ['Плюшевый ветеран', [['Огарок свечи', 2]]],
      ['Дедушкин приёмник', [['Резиновый друг', 1], ['Рабочая перчатка', 1]]],
      ['Часы с историей', [['Плюшевый ветеран', 2]]],
      ['Коробка из коробки', [['Дедушкин приёмник', 1], ['Резиновый друг', 1]]],
      ['Скейт из нулевых', [['Часы с историей', 1], ['Рабочая перчатка', 1]]],
      ['Плёночная камера', [['Часы с историей', 2]]],
      ['Ваза без ручки', [['Коробка из коробки', 1], ['Часы с историей', 1], ['Счастливая монетка', 1]]],
      ['Секретный альбом', [['Плёночная камера', 1], ['Коробка из коробки', 1], ['Счастливая монетка', 1]]],
      ['Ретро-приставка', [['Плёночная камера', 2], ['Резиновый друг', 1]]],
      ['Звонок из прошлого', [['Ваза без ручки', 1], ['Плёночная камера', 1], ['Ключ без хозяина', 1]]],
      ['Кубок неизвестного', [['Ретро-приставка', 2], ['Дедушкин приёмник', 1]]],
      ['Бабушкин «пластик»', [['Секретный альбом', 4]]],
      ['Почти настоящая корона', [['Бабушкин «пластик»', 1], ['Плёночная камера', 2], ['Звонок из прошлого', 1]]],
      ['НЛО с пробегом', [['Почти настоящая корона', 2], ['Бабушкин «пластик»', 1], ['Ретро-приставка', 1], ['Секретный альбом', 1]]]
    ];
    if (typeof Expansion !== "undefined") list.push(...Expansion.recipes);
    return list.map(([name, parts], id) => ({ id, output: byName.get(name), parts: parts.map(([name, count]) => ({ item: byName.get(name), count })) }));
  },
  cost(recipe) { return recipe.parts.reduce((sum, p) => sum + p.item[2] * p.count, 0); },
  available(state, name, isLocked) { return state.inventory.filter(x => x.item[1] === name && !isLocked(state, x.id)); },
  ingredients(state, recipe, isLocked) {
    const ids = [];
    for (const p of recipe.parts) { const found = this.available(state, p.item[1], isLocked).filter(x => !ids.includes(x.id)); if (found.length < p.count) return null; ids.push(...found.slice(0, p.count).map(x => x.id)); }
    return ids;
  },
  craft(state, recipe, isLocked, newId) {
    const ids = this.ingredients(state, recipe, isLocked); if (!ids) return false;
    state.inventory = state.inventory.filter(x => !ids.includes(x.id));
    state.inventory.push({ id: newId, item: [...recipe.output] });
    state.craftReceipt = { item: [...recipe.output], spent: this.cost(recipe), count: ids.length };
    return true;
  }
};
if (typeof module !== 'undefined') module.exports = CraftRules;

