extends Control
# Главный экран. Весь интерфейс собирается кодом, поэтому в редакторе
# ничего расставлять не нужно. Данные берём из GameData (каталог) и GameState (игрок).

var selected_case := 0
var busy := false          # true, пока трясётся коробка
var _loot_for := -1        # для какого кейса сейчас нарисован список предметов

var balance_label: Label
var tabs: TabContainer
var case_buttons: Array[Button] = []
var case_title: Label
var case_hint: Label
var loot_box: VBoxContainer
var box_label: Label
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
	var t := Theme.new()
	t.default_font_size = 18
	theme = t
	_build_ui()
	GameState.changed.connect(_refresh)
	_refresh()


# ---------------------------------------------------------------- сборка интерфейса

func _build_ui() -> void:
	var bg := ColorRect.new()
	bg.color = Color("#1c1a17")
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(bg)

	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	for side in ["left", "right", "top", "bottom"]:
		margin.add_theme_constant_override("margin_" + side, 16)
	add_child(margin)

	var root := VBoxContainer.new()
	root.add_theme_constant_override("separation", 10)
	margin.add_child(root)

	# верхняя панель: название, кнопка-клик, баланс
	var top := HBoxContainer.new()
	top.add_theme_constant_override("separation", 20)
	root.add_child(top)

	var title := Label.new()
	title.text = "ХЛАМ®"
	title.add_theme_font_size_override("font_size", 32)
	top.add_child(title)

	var spacer := Control.new()
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(spacer)

	var click_button := Button.new()
	click_button.text = "Найти монетку +0,10 Ŧ"
	click_button.pressed.connect(func(): GameState.click())
	top.add_child(click_button)

	balance_label = Label.new()
	balance_label.add_theme_font_size_override("font_size", 28)
	top.add_child(balance_label)

	# вкладки
	tabs = TabContainer.new()
	tabs.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root.add_child(tabs)
	tabs.add_child(_build_cases_tab())
	tabs.add_child(_build_inventory_tab())
	tabs.set_tab_title(0, "Кейсы")
	tabs.set_tab_title(1, "Инвентарь")


func _build_cases_tab() -> Control:
	var split := HBoxContainer.new()
	split.add_theme_constant_override("separation", 16)

	# слева: список кейсов
	var scroll := ScrollContainer.new()
	scroll.custom_minimum_size = Vector2(300, 0)
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	split.add_child(scroll)

	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.add_child(list)

	for i in GameData.cases.size():
		var c: Dictionary = GameData.cases[i]
		var b := Button.new()
		b.toggle_mode = true
		b.custom_minimum_size = Vector2(0, 56)
		b.alignment = HORIZONTAL_ALIGNMENT_LEFT
		b.text = "%s\n%s" % [c["name"], _price_text(c["price"])]
		b.pressed.connect(_on_case_pressed.bind(i))
		list.add_child(b)
		case_buttons.append(b)

	# справа: выбранный кейс
	var right := VBoxContainer.new()
	right.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right.add_theme_constant_override("separation", 8)
	split.add_child(right)

	case_title = Label.new()
	case_title.add_theme_font_size_override("font_size", 28)
	right.add_child(case_title)

	case_hint = Label.new()
	right.add_child(case_hint)

	var loot_scroll := ScrollContainer.new()
	loot_scroll.custom_minimum_size = Vector2(0, 210)
	right.add_child(loot_scroll)
	loot_box = VBoxContainer.new()
	loot_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	loot_scroll.add_child(loot_box)

	box_label = Label.new()
	box_label.text = "📦"
	box_label.add_theme_font_size_override("font_size", 80)
	box_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	right.add_child(box_label)

	open_button = Button.new()
	open_button.text = "Открыть кейс"
	open_button.custom_minimum_size = Vector2(0, 52)
	open_button.pressed.connect(_on_open_pressed)
	right.add_child(open_button)

	result_panel = PanelContainer.new()
	right.add_child(result_panel)
	var rbox := VBoxContainer.new()
	rbox.add_theme_constant_override("separation", 4)
	result_panel.add_child(rbox)

	result_rarity = Label.new()
	result_rarity.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	rbox.add_child(result_rarity)
	result_icon = Label.new()
	result_icon.add_theme_font_size_override("font_size", 64)
	result_icon.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	rbox.add_child(result_icon)
	result_name = Label.new()
	result_name.add_theme_font_size_override("font_size", 24)
	result_name.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	rbox.add_child(result_name)
	result_value = Label.new()
	result_value.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	rbox.add_child(result_value)

	var buttons := HBoxContainer.new()
	buttons.add_theme_constant_override("separation", 12)
	rbox.add_child(buttons)
	sell_button = Button.new()
	sell_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sell_button.pressed.connect(_on_sell_pressed)
	buttons.add_child(sell_button)
	keep_button = Button.new()
	keep_button.text = "Оставить себе"
	keep_button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	keep_button.pressed.connect(_on_keep_pressed)
	buttons.add_child(keep_button)

	status_label = Label.new()
	status_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	right.add_child(status_label)

	return split


func _build_inventory_tab() -> Control:
	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 10)

	var head := HBoxContainer.new()
	box.add_child(head)
	inv_summary = Label.new()
	inv_summary.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	head.add_child(inv_summary)
	sell_all_button = Button.new()
	sell_all_button.text = "Продать всё"
	sell_all_button.pressed.connect(_on_sell_all_pressed)
	head.add_child(sell_all_button)

	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	box.add_child(scroll)

	inv_grid = GridContainer.new()
	inv_grid.columns = 4
	inv_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	inv_grid.add_theme_constant_override("h_separation", 10)
	inv_grid.add_theme_constant_override("v_separation", 10)
	scroll.add_child(inv_grid)

	return box


# ---------------------------------------------------------------- перерисовка

# Рисует всё по текущему состоянию GameState
func _refresh() -> void:
	balance_label.text = "%s Ŧ" % GameData.fmt(GameState.balance)

	var has_pending := not GameState.pending.is_empty()
	if has_pending:
		selected_case = GameState.pending["case_index"]
	var c: Dictionary = GameData.cases[selected_case]

	for i in case_buttons.size():
		case_buttons[i].set_pressed_no_signal(i == selected_case)
		case_buttons[i].disabled = has_pending or busy

	case_title.text = c["name"]
	case_hint.text = "Бесплатно. Сколько угодно раз." if c["price"] == 0 \
			else "%s тугриков за открытие" % GameData.fmt(c["price"])

	if _loot_for != selected_case:
		_fill_loot(c)
		_loot_for = selected_case

	open_button.visible = not has_pending
	open_button.disabled = busy or GameState.balance < c["price"]
	box_label.visible = busy or not has_pending
	result_panel.visible = has_pending and not busy

	if has_pending:
		var item: Dictionary = GameState.pending["item"]
		var col: Color = GameData.rarity_colors[item["rarity"]]
		result_rarity.text = "%s ПРЕДМЕТ" % GameData.rarities[item["rarity"]]
		result_rarity.add_theme_color_override("font_color", col)
		result_icon.text = item["icon"]
		result_name.text = item["name"]
		result_name.add_theme_color_override("font_color", col)
		result_value.text = "%s Ŧ" % GameData.fmt(item["value"])
		sell_button.text = "Продать за %s Ŧ" % GameData.fmt(item["value"])
	elif not busy and GameState.balance < c["price"]:
		status_label.text = "Не хватает тугриков. Начни с бесплатного кейса или найди монетку."

	_refresh_inventory()


# Список предметов выбранного кейса с шансами
func _fill_loot(c: Dictionary) -> void:
	for child in loot_box.get_children():
		loot_box.remove_child(child)
		child.queue_free()
	for item in c["items"]:
		var col: Color = GameData.rarity_colors[item["rarity"]]
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 12)
		loot_box.add_child(row)

		var icon_l := Label.new()
		icon_l.text = item["icon"]
		row.add_child(icon_l)

		var name_l := Label.new()
		name_l.text = item["name"]
		name_l.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		name_l.add_theme_color_override("font_color", col)
		row.add_child(name_l)

		var value_l := Label.new()
		value_l.text = "%s Ŧ" % GameData.fmt(item["value"])
		row.add_child(value_l)

		var chance_l := Label.new()
		chance_l.text = "%d%%" % int(item["chance"])
		chance_l.custom_minimum_size = Vector2(50, 0)
		chance_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		row.add_child(chance_l)


func _refresh_inventory() -> void:
	var count := GameState.inventory.size()
	tabs.set_tab_title(1, "Инвентарь (%d)" % count)
	inv_summary.text = "%d предметов · Общая ценность %s Ŧ" % [count, GameData.fmt(GameState.inventory_value())]
	sell_all_button.disabled = count == 0

	for child in inv_grid.get_children():
		inv_grid.remove_child(child)
		child.queue_free()

	if count == 0:
		var empty := Label.new()
		empty.text = "Пока здесь только пыль.\nОткрой кейс и сохрани свою первую находку."
		inv_grid.add_child(empty)
		return

	for entry in GameState.inventory:
		inv_grid.add_child(_make_card(entry))


# Карточка предмета в инвентаре
func _make_card(entry: Dictionary) -> Control:
	var item: Dictionary = entry["item"]
	var col: Color = GameData.rarity_colors[item["rarity"]]

	var card := PanelContainer.new()
	card.custom_minimum_size = Vector2(190, 0)
	card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var v := VBoxContainer.new()
	card.add_child(v)

	var rarity_l := Label.new()
	rarity_l.text = GameData.rarities[item["rarity"]]
	rarity_l.add_theme_color_override("font_color", col)
	rarity_l.add_theme_font_size_override("font_size", 13)
	rarity_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(rarity_l)

	var icon_l := Label.new()
	icon_l.text = item["icon"]
	icon_l.add_theme_font_size_override("font_size", 44)
	icon_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	v.add_child(icon_l)

	var name_l := Label.new()
	name_l.text = item["name"]
	name_l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	name_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	name_l.custom_minimum_size = Vector2(0, 48)
	v.add_child(name_l)

	var b := Button.new()
	b.text = "Продать за %s Ŧ" % GameData.fmt(item["value"])
	b.pressed.connect(_on_sell_item_pressed.bind(entry["id"]))
	v.add_child(b)
	return card


# ---------------------------------------------------------------- действия игрока

func _on_case_pressed(i: int) -> void:
	if busy or not GameState.pending.is_empty():
		_refresh()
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
	box_label.pivot_offset = box_label.size / 2.0
	var tween := create_tween()
	for i in 6:
		tween.tween_property(box_label, "rotation_degrees", 10.0 if i % 2 == 0 else -10.0, 0.07)
	tween.tween_property(box_label, "rotation_degrees", 0.0, 0.07)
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
