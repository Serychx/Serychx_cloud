extends Node
# GameState — автозагрузка: баланс, инвентарь, открытие кейсов, продажа, сохранение.
# Это «мозг» игры. Интерфейс только показывает то, что здесь хранится.

signal changed  # сообщает интерфейсу: «данные поменялись, перерисуйся»

const SAVE_PATH := "user://hlam_save.json"
const CLICK_REWARD := 0.10  # сколько тугриков даёт клик по кнопке

var balance: float = 0.0
var inventory: Array = []     # элементы вида {"id": "7", "item": {icon, name, value, rarity}}
var opened: int = 0           # сколько кейсов открыто за всё время
var clicks: int = 0
var pending: Dictionary = {}  # выпавший, но ещё не решённый предмет: {"case_index", "item"}
var _next_id: int = 0


func _ready() -> void:
	load_game()


# Уникальный номер для каждого предмета в инвентаре
func new_id() -> String:
	_next_id += 1
	return str(_next_id)


# Клик по кнопке «Найти монетку»
func click() -> void:
	balance = GameData.money(balance + CLICK_REWARD)
	clicks += 1
	_commit()


# Открыть кейс: списать цену и выбрать предмет. Возвращает false, если нельзя.
func open_case(case_index: int) -> bool:
	if not pending.is_empty():
		return false  # сначала реши судьбу прошлого предмета
	var case_data: Dictionary = GameData.cases[case_index]
	var price: float = case_data["price"]
	if balance < price:
		return false
	var item: Dictionary = GameData.draw(case_data)
	balance = GameData.money(balance - price)
	opened += 1
	pending = {"case_index": case_index, "item": _slim(item)}
	_commit()
	return true


# Решить судьбу выпавшего предмета: оставить в инвентаре (keep = true) или продать
func settle(keep: bool) -> void:
	if pending.is_empty():
		return
	var item: Dictionary = pending["item"]
	if keep:
		inventory.append({"id": new_id(), "item": item})
	else:
		balance = GameData.money(balance + float(item["value"]))
	pending = {}
	_commit()


# Продать один предмет из инвентаря. Возвращает сумму.
func sell_item(id: String) -> float:
	for i in inventory.size():
		if inventory[i]["id"] == id:
			var value: float = inventory[i]["item"]["value"]
			inventory.remove_at(i)
			balance = GameData.money(balance + value)
			_commit()
			return value
	return 0.0


# Продать всё из инвентаря. Возвращает сумму.
func sell_all() -> float:
	var total: float = 0.0
	for entry in inventory:
		total += float(entry["item"]["value"])
	inventory.clear()
	balance = GameData.money(balance + total)
	_commit()
	return total


func inventory_value() -> float:
	var total: float = 0.0
	for entry in inventory:
		total += float(entry["item"]["value"])
	return total


# В сохранение кладём только нужные поля предмета
func _slim(item: Dictionary) -> Dictionary:
	return {
		"icon": item["icon"],
		"name": item["name"],
		"value": item["value"],
		"rarity": int(item["rarity"]),
	}


func _commit() -> void:
	save_game()
	changed.emit()


func save_game() -> void:
	var data := {
		"balance": balance,
		"inventory": inventory,
		"opened": opened,
		"clicks": clicks,
		"pending": pending,
		"next_id": _next_id,
	}
	var file := FileAccess.open(SAVE_PATH, FileAccess.WRITE)
	if file == null:
		push_error("Не удалось сохранить игру")
		return
	file.store_string(JSON.stringify(data))


func load_game() -> void:
	if not FileAccess.file_exists(SAVE_PATH):
		return
	var file := FileAccess.open(SAVE_PATH, FileAccess.READ)
	if file == null:
		return
	var data: Variant = JSON.parse_string(file.get_as_text())
	if typeof(data) != TYPE_DICTIONARY:
		return
	balance = float(data.get("balance", 0.0))
	opened = int(data.get("opened", 0))
	clicks = int(data.get("clicks", 0))
	_next_id = int(data.get("next_id", 0))
	inventory = []
	for entry in data.get("inventory", []):
		var item: Dictionary = entry["item"]
		item["rarity"] = int(item["rarity"])
		inventory.append({"id": str(entry["id"]), "item": item})
	pending = {}
	var saved_pending: Variant = data.get("pending", {})
	if typeof(saved_pending) == TYPE_DICTIONARY and not saved_pending.is_empty():
		saved_pending["case_index"] = int(saved_pending["case_index"])
		saved_pending["item"]["rarity"] = int(saved_pending["item"]["rarity"])
		pending = saved_pending
