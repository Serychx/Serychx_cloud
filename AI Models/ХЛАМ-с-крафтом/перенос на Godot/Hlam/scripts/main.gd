extends Control
# Главный экран. Весь интерфейс собирается кодом, поэтому в редакторе
# ничего расставлять не нужно. Каталог берём из GameData, данные игрока из GameState.
# Цвета и стиль повторяют оригинальное приложение (тёмный фон, лаймовый акцент).

const BG := Color("#101211")
const PANEL := Color("#1a1d1b")
const LINE := Color("#303530")
const MUTED := Color("#8b938b")
const LIME := Color("#d3fc77")
const INK := Color("#151c10")
const TEXT := Color("#f3f4ec")
const SELECTED := Color("#21271c")
const BTN2 := Color("#30362e")
const BTN2_LINE := Color("#4a5342")

var selected_case := 0
var busy := false          # true, пока трясётся коробка
var _loot_for := -1        # для какого кейса сейчас нарисован список предметов
var bold_font: Font

var balance_label: Label
var nav_buttons: Array[Button] = []
var pages: Array[Control] = []
var case_cards: Array[PanelContainer] = []
var stage_eyebrow: Label
var case_title: Label
var case_hint: Label
var loot_grid: GridContainer
var stage_box: BoxIcon
var open_button: Button
var status_label: Label
var result_panel: PanelContainer
var result_rarity: Label
var result_icon: Label
var result_name: Label
var result_value: Label
var sell_button: Button
var keep_button: Button
var inv_summary: Label
var inv_grid: GridContainer
var sell_all_button: Button


func _ready() -> void:
	_make_fonts()
	_build_ui()
	GameState.changed.connect(_refresh)
	_refresh()


# ---------------------------------------------------------------- шрифты и стили

# Встроенный шрифт + цветные эмодзи (файл лежит в проекте, не зависит от системы)
func _make_fonts() -> void:
	# Шрифт читаем прямо из файла, поэтому ему не нужен импорт в редакторе
	var fallbacks: Array[Font] = []
	var emoji := FontFile.new()
	if emoji.load_dynamic_font("res://fonts/NotoColorEmoji.ttf") == OK:
		fallbacks.append(emoji)
	else:
		push_warning("Шрифт эмодзи не загрузился, иконки могут не показаться")

	var regular := FontVariation.new()
	regular.base_font = ThemeDB.fallback_font
	regular.fallbacks = fallbacks

	var bold := FontVariation.new()
	bold.base_font = ThemeDB.fallback_font
	bold.variation_embolden = 0.7
	bold.fallbacks = fallbacks
	bold_font = bold

	var t := Theme.new()
	t.default_font = regular
	t.default_font_size = 16
	theme = t


func _box(bg: Color, border: Color, radius: int, pad_h: int, pad_v: int, border_w: int = 1) -> StyleBoxFlat:
	var s := StyleBoxFlat.new()
	s.bg_color = bg
	s.border_color = border
	s.set_border_width_all(border_w if border.a > 0.0 else 0)
	s.set_corner_radius_all(radius)
	s.content_margin_left = pad_h
	s.content_margin_right = pad_h
	s.content_margin_top = pad_v
	s.content_margin_bottom = pad_v
	return s


func _label(text: String, font_size: int = 16, color: Color = TEXT, bold: bool = false) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", font_size)
	l.add_theme_color_override("font_color", color)
	if bold:
		l.add_theme_font_override("font", bold_font)
	return l


# Кнопка: primary = лаймовая (главное действие), иначе тёмная
func _style_button(b: Button, primary: bool) -> void:
	var normal: StyleBoxFlat
	var hover: StyleBoxFlat
	var pressed: StyleBoxFlat
	var disabled: StyleBoxFlat
	if primary:
		normal = _box(LIME, Color.TRANSPARENT, 7, 24, 13)
		hover = _box(Color("#e1ffab"), Color.TRANSPARENT, 7, 24, 13)
		pressed = _box(Color("#bfe85f"), Color.TRANSPARENT, 7, 24, 13)
		disabled = _box(Color(LIME, 0.35), Color.TRANSPARENT, 7, 24, 13)
		b.add_theme_color_override("font_color", INK)
		b.add_theme_color_override("font_hover_color", INK)
		b.add_theme_color_override("font_pressed_color", INK)
		b.add_theme_color_override("font_disabled_color", Color(INK, 0.6))
	else:
		normal = _box(BTN2, BTN2_LINE, 7, 20, 11)
		hover = _box(Color("#3a4137"), BTN2_LINE, 7, 20, 11)
		pressed = _box(Color("#272c25"), BTN2_LINE, 7, 20, 11)
		disabled = _box(Color(BTN2, 0.5), Color(BTN2_LINE, 0.5), 7, 20, 11)
		b.add_theme_color_override("font_color", TEXT)
		b.add_theme_color_override("font_hover_color", TEXT)
		b.add_theme_color_override("font_pressed_color", TEXT)
		b.add_theme_color_override("font_disabled_color", Color(TEXT, 0.4))
	b.add_theme_stylebox_override("normal", normal)
	b.add_theme_stylebox_override("hover", hover)
	b.add_theme_stylebox_override("pressed", pressed)
	b.add_theme_stylebox_override("disabled", disabled)
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	b.add_theme_font_override("font", bold_font)
	b.add_theme_font_size_override("font_size", 15)


# Пункт верхнего меню: серый текст, у активного белый и лаймовая линия снизу
func _style_nav(b: Button) -> void:
	var off := _box(Color.TRANSPARENT, Color.TRANSPARENT, 0, 4, 0)
	var on := _box(Color.TRANSPARENT, Color.TRANSPARENT, 0, 4, 0)
	on.border_color = LIME
	on.border_width_bottom = 3
	b.add_theme_stylebox_override("normal", off)
	b.add_theme_stylebox_override("hover", off)
	b.add_theme_stylebox_override("pressed", on)
	b.add_theme_stylebox_override("hover_pressed", on)
	b.add_theme_stylebox_override("focus", StyleBoxEmpty.new())
	b.add_theme_color_override("font_color", MUTED)
	b.add_theme_color_override("font_hover_color", TEXT)
	b.add_theme_color_override("font_pressed_color", Color.WHITE)
	b.add_theme_color_override("font_hover_pressed_color", Color.WHITE)
	b.add_theme_font_override("font", bold_font)
	b.add_theme_font_size_override("font_size", 16)


# ---------------------------------------------------------------- сборка интерфейса

func _build_ui() -> void:
	var bg := ColorRect.new()
	bg.color = BG
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(bg)

	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 28)
	margin.add_theme_constant_override("margin_right", 28)
	margin.add_theme_constant_override("margin_top", 0)
	margin.add_theme_constant_override("margin_bottom", 18)
	add_child(margin)

	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 0)
	margin.add_child(root)

	# --- шапка: логотип, меню, монетка, баланс
	var header := HBoxContainer.new()
	header.custom_minimum_size = Vector2(0, 72)
	header.add_theme_constant_override("separation", 26)
	root.add_child(header)

	var logo := HBoxContainer.new()
	logo.add_theme_constant_override("separation", 2)
	logo.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	logo.add_child(_label("ХЛАМ", 30, TEXT, true))
	var reg := _label("®", 13, LIME, true)
	reg.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	logo.add_child(reg)
	header.add_child(logo)

	var group := ButtonGroup.new()
	for i in 2:
		var nb := Button.new()
		nb.toggle_mode = true
		nb.button_group = group
		_style_nav(nb)
		nb.pressed.connect(_show_page.bind(i))
		header.add_child(nb)
		nav_buttons.append(nb)
	nav_buttons[0].text = "Кейсы"
	nav_buttons[1].text = "Инвентарь"
	nav_buttons[0].button_pressed = true

	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header.add_child(spacer)

	var coin := Button.new()
	coin.text = "Найти монетку  +0,10 Ŧ"
	coin.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	_style_button(coin, false)
	coin.pressed.connect(func(): GameState.click())
	header.add_child(coin)

	var wallet := PanelContainer.new()
	wallet.custom_minimum_size = Vector2(160, 0)
	wallet.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	wallet.add_theme_stylebox_override("panel", _box(Color.TRANSPARENT, LINE, 9, 16, 7))
	header.add_child(wallet)
	var wv := VBoxContainer.new()
	wv.add_theme_constant_override("separation", -3)
	wallet.add_child(wv)
	wv.add_child(_label("БАЛАНС", 10, MUTED, true))
	var wh := HBoxContainer.new()
	wh.add_theme_constant_override("separation", 0)
	wv.add_child(wh)
	balance_label = _label("0", 22, TEXT, true)
	wh.add_child(balance_label)
	wh.add_child(_label(" Ŧ", 22, LIME, true))

	var line := ColorRect.new()
	line.color = LINE
	line.custom_minimum_size = Vector2(0, 1)
	root.add_child(line)

	var gap := Control.new()
	gap.custom_minimum_size = Vector2(0, 16)
	root.add_child(gap)

	# --- страницы
	var holder := Control.new()
	holder.size_flags_vertical = Control.SIZE_EXPAND_FILL
	holder.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	root.add_child(holder)

	var cases_page := _build_cases_page()
	var inv_page := _build_inventory_page()
	for p in [cases_page, inv_page]:
		p.set_anchors_preset(Control.PRESET_FULL_RECT)
		holder.add_child(p)
		pages.append(p)
	_show_page(0)


func _build_cases_page() -> Control:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 18)

	# слева: список кейсов
	var scroll := ScrollContainer.new()
	scroll.custom_minimum_size = Vector2(340, 0)
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	row.add_child(scroll)
	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 8)
	scroll.add_child(list)
	for i in GameData.cases.size():
		var card := _make_case_card(i)
		list.add_child(card)
		case_cards.append(card)

	# справа: сцена выбранного кейса
	var stage := PanelContainer.new()
	stage.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	stage.add_theme_stylebox_override("panel", _box(PANEL, LINE, 14, 24, 18))
	row.add_child(stage)

	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 6)
	stage.add_child(v)

	var eyebrow := HBoxContainer.new()
	eyebrow.add_theme_constant_override("separation", 8)
	v.add_child(eyebrow)
	var dot := ColorRect.new()
	dot.color = LIME
	dot.custom_minimum_size = Vector2(6, 6)
	dot.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	eyebrow.add_child(dot)
	stage_eyebrow = _label("", 11, MUTED, true)
	eyebrow.add_child(stage_eyebrow)

	case_title = _label("", 32, TEXT, true)
	v.add_child(case_title)
	case_hint = _label("", 14, MUTED)
	v.add_child(case_hint)

	var gap := Control.new()
	gap.custom_minimum_size = Vector2(0, 6)
	v.add_child(gap)

	loot_grid = GridContainer.new()
	loot_grid.columns = 4
	loot_grid.add_theme_constant_override("h_separation", 8)
	loot_grid.add_theme_constant_override("v_separation", 8)
	v.add_child(loot_grid)

	var fill := Control.new()
	fill.size_flags_vertical = Control.SIZE_EXPAND_FILL
	v.add_child(fill)

	stage_box = BoxIcon.new()
	stage_box.custom_minimum_size = Vector2(170, 112)
	stage_box.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	v.add_child(stage_box)

	open_button = Button.new()
	open_button.text = "Открыть кейс"
	open_button.custom_minimum_size = Vector2(260, 0)
	open_button.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	_style_button(open_button, true)
	open_button.pressed.connect(_on_open_pressed)
	v.add_child(open_button)

	# результат открытия (показывается вместо кнопки)
	result_panel = PanelContainer.new()
	v.add_child(result_panel)
	var rbox := VBoxContainer.new()
	rbox.add_theme_constant_override("separation", 2)
	result_panel.add_child(rbox)
	result_rarity = _label("", 11, MUTED, true)
	result_rarity.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	rbox.add_child(result_rarity)
	result_icon = _label("", 56)
	result_icon.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	rbox.add_child(result_icon)
	result_name = _label("", 24, TEXT, true)
	result_name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	rbox.add_child(result_name)
	result_value = _label("", 18, LIME, true)
	result_value.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	rbox.add_child(result_value)
	var gap2 := Control.new()
	gap2.custom_minimum_size = Vector2(0, 8)
	rbox.add_child(gap2)
	var buttons := HBoxContainer.new()
	buttons.add_theme_constant_override("separation", 12)
	rbox.add_child(buttons)
	sell_button = Button.new()
	sell_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_style_button(sell_button, false)
	sell_button.pressed.connect(_on_sell_pressed)
	buttons.add_child(sell_button)
	keep_button = Button.new()
	keep_button.text = "Оставить себе"
	keep_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_style_button(keep_button, true)
	keep_button.pressed.connect(_on_keep_pressed)
	buttons.add_child(keep_button)

	var fill2 := Control.new()
	fill2.size_flags_vertical = Control.SIZE_EXPAND_FILL
	v.add_child(fill2)

	status_label = _label("", 14, MUTED)
	status_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	v.add_child(status_label)

	return row


# Карточка кейса в списке слева
func _make_case_card(i: int) -> PanelContainer:
	var c: Dictionary = GameData.cases[i]
	var card := PanelContainer.new()
	card.custom_minimum_size = Vector2(0, 86)
	card.add_theme_stylebox_override("panel", _box(PANEL, LINE, 10, 10, 8))

	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	card.add_child(row)

	var icon := BoxIcon.new()
	icon.custom_minimum_size = Vector2(84, 64)
	icon.set_colors(c["color"], c["light"])
	row.add_child(icon)

	var col := VBoxContainer.new()
	col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	col.alignment = BoxContainer.ALIGNMENT_CENTER
	col.add_theme_constant_override("separation", 1)
	row.add_child(col)
	col.add_child(_label(c["tag"], 9, c["accent"], true))
	col.add_child(_label(c["name"], 16, TEXT, true))
	var price_l := _label(_price_text(c["price"]), 14, LIME if c["price"] > 0 else MUTED, true)
	col.add_child(price_l)

	# невидимая кнопка поверх всей карточки принимает клики
	var hit := Button.new()
	hit.flat = true
	hit.focus_mode = Control.FOCUS_NONE
	for state in ["normal", "hover", "pressed", "disabled", "focus"]:
		hit.add_theme_stylebox_override(state, StyleBoxEmpty.new())
	hit.pressed.connect(_on_case_pressed.bind(i))
	card.add_child(hit)
	return card


func _build_inventory_page() -> Control:
	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 12)

	var head := HBoxContainer.new()
	box.add_child(head)
	inv_summary = _label("", 16, MUTED, true)
	inv_summary.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	inv_summary.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	head.add_child(inv_summary)
	sell_all_button = Button.new()
	sell_all_button.text = "Продать всё"
	_style_button(sell_all_button, false)
	sell_all_button.pressed.connect(_on_sell_all_pressed)
	head.add_child(sell_all_button)

	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	box.add_child(scroll)

	inv_grid = GridContainer.new()
	inv_grid.columns = 5
	inv_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	inv_grid.add_theme_constant_override("h_separation", 10)
	inv_grid.add_theme_constant_override("v_separation", 10)
	scroll.add_child(inv_grid)
	return box


# Плитка предмета (и в списке находок кейса, и в инвентаре)
func _make_tile(item: Dictionary, top_text: String) -> PanelContainer:
	var col: Color = GameData.rarity_colors[item["rarity"]]
	var tile := PanelContainer.new()
	tile.custom_minimum_size = Vector2(0, 100)
	tile.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tile.add_theme_stylebox_override("panel", _box(Color("#141715"), col.darkened(0.55), 9, 8, 6))

	var v := VBoxContainer.new()
	v.add_theme_constant_override("separation", 1)
	tile.add_child(v)

	var top := _label(top_text, 10, col, true)
	top.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	v.add_child(top)

	var icon := _label(item["icon"], 30)
	icon.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(icon)

	var name_l := _label(item["name"], 13, TEXT, true)
	name_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	name_l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	name_l.custom_minimum_size = Vector2(60, 34)
	name_l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	v.add_child(name_l)

	var price := _label("%s Ŧ" % GameData.fmt(item["value"]), 13, LIME, true)
	price.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(price)
	return tile


# ---------------------------------------------------------------- перерисовка

func _show_page(i: int) -> void:
	for j in pages.size():
		pages[j].visible = (j == i)


# Рисует всё по текущему состоянию GameState
func _refresh() -> void:
	balance_label.text = GameData.fmt(GameState.balance)

	var has_pending := not GameState.pending.is_empty()
	if has_pending:
		selected_case = GameState.pending["case_index"]
	var c: Dictionary = GameData.cases[selected_case]

	for i in case_cards.size():
		var sel := (i == selected_case)
		case_cards[i].add_theme_stylebox_override("panel", _box(SELECTED if sel else PANEL, LIME if sel else LINE, 10, 10, 8))

	stage_eyebrow.text = "КЕЙС %02d / %d" % [selected_case + 1, GameData.cases.size()]
	case_title.text = c["name"]
	case_hint.text = "Бесплатно. Сколько угодно раз." if c["price"] == 0 \
			else "%s тугриков за открытие" % GameData.fmt(c["price"])
	stage_box.set_colors(c["color"], c["light"])

	if _loot_for != selected_case:
		_fill_loot(c)
		_loot_for = selected_case

	loot_grid.visible = not has_pending  # пока виден результат, список находок прячем
	open_button.visible = not has_pending
	open_button.disabled = busy or GameState.balance < c["price"]
	stage_box.visible = busy or not has_pending
	result_panel.visible = has_pending and not busy

	if has_pending:
		var item: Dictionary = GameState.pending["item"]
		var col: Color = GameData.rarity_colors[item["rarity"]]
		result_panel.add_theme_stylebox_override("panel", _box(Color("#141715"), col.darkened(0.2), 12, 18, 12, 2))
		result_rarity.text = "%s ПРЕДМЕТ" % GameData.rarities[item["rarity"]]
		result_rarity.add_theme_color_override("font_color", col)
		result_icon.text = item["icon"]
		result_name.text = item["name"]
		result_value.text = "%s Ŧ" % GameData.fmt(item["value"])
		sell_button.text = "Продать за %s Ŧ" % GameData.fmt(item["value"])
	elif not busy and GameState.balance < c["price"]:
		status_label.text = "Не хватает тугриков. Начни с бесплатного кейса или найди монетку."

	_refresh_inventory()


# Находки выбранного кейса с шансами
func _fill_loot(c: Dictionary) -> void:
	for child in loot_grid.get_children():
		loot_grid.remove_child(child)
		child.queue_free()
	for item in c["items"]:
		loot_grid.add_child(_make_tile(item, "%d%%" % int(item["chance"])))


func _refresh_inventory() -> void:
	var count := GameState.inventory.size()
	nav_buttons[1].text = "Инвентарь  %d" % count if count > 0 else "Инвентарь"
	inv_summary.text = "%d предметов  ·  Общая ценность %s Ŧ" % [count, GameData.fmt(GameState.inventory_value())]
	sell_all_button.disabled = count == 0

	for child in inv_grid.get_children():
		inv_grid.remove_child(child)
		child.queue_free()

	if count == 0:
		inv_grid.columns = 1
		var empty := _label("Пока здесь только пыль.\nОткрой кейс и сохрани свою первую находку.", 16, MUTED)
		inv_grid.add_child(empty)
		return

	inv_grid.columns = 5
	for entry in GameState.inventory:
		var item: Dictionary = entry["item"]
		var tile := _make_tile(item, GameData.rarities[item["rarity"]])
		var b := Button.new()
		b.text = "Продать за %s Ŧ" % GameData.fmt(item["value"])
		_style_button(b, false)
		b.add_theme_font_size_override("font_size", 12)
		b.pressed.connect(_on_sell_item_pressed.bind(entry["id"]))
		tile.get_child(0).add_child(b)
		inv_grid.add_child(tile)


# ---------------------------------------------------------------- действия игрока

func _on_case_pressed(i: int) -> void:
	if busy or not GameState.pending.is_empty():
		return
	selected_case = i
	status_label.text = ""
	_refresh()


func _on_open_pressed() -> void:
	if busy:
		return
	busy = true  # пока busy = true, результат скрыт (идёт «тряска» коробки)
	if not GameState.open_case(selected_case):
		busy = false
		_refresh()
		return
	status_label.text = "Коробка трясётся…"
	await _shake_box()
	busy = false
	status_label.text = "Ну что, сокровище или на продажу?"
	_refresh()


func _shake_box() -> void:
	var tween := create_tween()
	for i in 6:
		tween.tween_property(stage_box, "rotation_degrees", 9.0 if i % 2 == 0 else -9.0, 0.07)
	tween.tween_property(stage_box, "rotation_degrees", 0.0, 0.07)
	await tween.finished


func _on_sell_pressed() -> void:
	if GameState.pending.is_empty():
		return
	var value: float = GameState.pending["item"]["value"]
	GameState.settle(false)
	status_label.text = "+%s тугриков. Хлам превращается в возможности." % GameData.fmt(value)


func _on_keep_pressed() -> void:
	if GameState.pending.is_empty():
		return
	GameState.settle(true)
	status_label.text = "Находка в инвентаре. Коллекция становится страннее."


func _on_sell_item_pressed(id: String) -> void:
	var value := GameState.sell_item(id)
	status_label.text = "+%s тугриков за проданный предмет." % GameData.fmt(value)


func _on_sell_all_pressed() -> void:
	var total := GameState.sell_all()
	status_label.text = "Всё продано: +%s тугриков." % GameData.fmt(total)


func _price_text(price: float) -> String:
	return "Бесплатно" if price == 0 else "%s Ŧ" % GameData.fmt(price)
