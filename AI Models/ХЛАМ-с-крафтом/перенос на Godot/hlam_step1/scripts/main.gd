extends Node
# Временный тест: 10 000 раз «открываем» кейс «Золотая свалка»
# и смотрим, как часто выпадает каждый предмет.

func _ready() -> void:
	var case_data: Dictionary = GameData.cases[3]
	var counts := {}
	for _i in 10000:
		var item: Dictionary = GameData.draw(case_data)
		counts[item["name"]] = counts.get(item["name"], 0) + 1
	print("Кейс: ", case_data["name"])
	for item_name in counts:
		print(item_name, ": ", counts[item_name] / 100.0, "%")
