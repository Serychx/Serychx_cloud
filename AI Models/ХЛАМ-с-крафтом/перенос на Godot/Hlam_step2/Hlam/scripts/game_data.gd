extends Node
# GameData — автозагрузка (синглтон). Читает JSON с кейсами и рецептами
# и умеет выбирать случайный предмет из кейса.
# Доступна из любого скрипта по имени: GameData.cases, GameData.draw(...)

const CASES_PATH := "res://data/cases.json"
const RECIPES_PATH := "res://data/recipes.json"

var rarities: Array = []        # названия редкостей: ОБЫЧНЫЙ ... ЛЕГЕНДАРНЫЙ
var rarity_colors: Array = []   # цвета редкостей (Color), индекс = номер редкости
var cases: Array = []           # все кейсы (24 штуки)
var scrap: Dictionary = {}      # предмет «Обрывок» (нужен для крафта)
var recipes: Array = []         # рецепты крафта (124 штуки)

var _rng := RandomNumberGenerator.new()


func _ready() -> void:
	_rng.randomize()  # чтобы каждый запуск выпадало по-разному
	_load_cases()
	_load_recipes()
	print("GameData: кейсов %d, рецептов %d" % [cases.size(), recipes.size()])


# Читает JSON-файл и возвращает словарь (пустой, если что-то пошло не так)
func _read_json(path: String) -> Dictionary:
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		push_error("Не удалось открыть файл: " + path)
		return {}
	var data: Variant = JSON.parse_string(file.get_as_text())
	if typeof(data) != TYPE_DICTIONARY:
		push_error("Файл повреждён или не JSON: " + path)
		return {}
	return data


func _load_cases() -> void:
	var data := _read_json(CASES_PATH)
	rarities = data.get("rarities", [])
	rarity_colors = []
	for hex in data.get("rarity_colors", []):
		rarity_colors.append(Color.html(hex))
	cases = data.get("cases", [])
	for c in cases:
		# Цвета коробки из текста («#c3a17b») в настоящий Color
		c["color"] = Color.html(c["color"])
		c["light"] = Color.html(c["light"])
		c["accent"] = Color.html(c["accent"])
		# JSON хранит числа как float, а редкость нам нужна целым
		for item in c["items"]:
			item["rarity"] = int(item["rarity"])


func _load_recipes() -> void:
	var data := _read_json(RECIPES_PATH)
	scrap = data.get("scrap", {})
	recipes = data.get("recipes", [])
	for r in recipes:
		r["rarity"] = int(r["rarity"])
		for part in r["parts"]:
			part["count"] = int(part["count"])


# Выбирает случайный предмет из кейса с учётом шансов (в сумме 100%)
func draw(case_data: Dictionary) -> Dictionary:
	var roll := _rng.randf() * 100.0
	var total := 0.0
	for item in case_data["items"]:
		total += item["chance"]
		if total > roll:
			return item
	return case_data["items"][-1]  # на случай ошибок округления


# Округление денег до копеек (как Economy.money в оригинале)
func money(value: float) -> float:
	return snappedf(value, 0.01)


# Красивая запись числа: 12345.5 -> «12 345,5» (как toLocaleString('ru-RU') в оригинале)
func fmt(value: float) -> String:
	var v := snappedf(absf(value), 0.01)
	var whole := int(v)
	var cents := roundi((v - whole) * 100.0)
	if cents >= 100:
		whole += 1
		cents = 0
	var digits := str(whole)
	var out := ""
	var count := 0
	for i in range(digits.length() - 1, -1, -1):
		out = digits[i] + out
		count += 1
		if count % 3 == 0 and i > 0:
			out = " " + out
	if cents > 0:
		out += "," + ("%02d" % cents).rstrip("0")
	return ("-" if value < 0 else "") + out
