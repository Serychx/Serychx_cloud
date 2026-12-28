class_name BoxIcon
extends Control
# Нарисованная коробка кейса (вместо эмодзи 📦). Цвета берутся из данных кейса.

var body_color := Color("#93714e")
var light_color := Color("#d1af77")


func _init() -> void:
	custom_minimum_size = Vector2(120, 100)
	mouse_filter = Control.MOUSE_FILTER_IGNORE


func set_colors(body: Color, light: Color) -> void:
	body_color = body
	light_color = light
	queue_redraw()


func _notification(what: int) -> void:
	if what == NOTIFICATION_RESIZED:
		pivot_offset = size / 2.0  # чтобы коробка трястась вокруг центра
		queue_redraw()


func _draw() -> void:
	var bw := minf(size.x, size.y * 1.3) * 0.8   # ширина корпуса
	var bh := bw * 0.6                           # высота корпуса
	var lid_h := bw * 0.22                       # высота крышки
	var x0 := (size.x - bw) / 2.0
	var y0 := (size.y - (bh + lid_h)) / 2.0

	# корпус + тень под крышкой
	draw_rect(Rect2(x0, y0 + lid_h, bw, bh), body_color)
	draw_rect(Rect2(x0, y0 + lid_h, bw, bh * 0.1), body_color.darkened(0.3))

	# крышка чуть шире корпуса, с лентой посередине
	var lx := x0 - bw * 0.04
	var lw := bw * 1.08
	draw_rect(Rect2(lx, y0, lw, lid_h), light_color)
	draw_rect(Rect2(lx, y0 + lid_h - 3.0, lw, 3.0), light_color.darkened(0.3))
	draw_rect(Rect2(x0 + bw / 2.0 - bw * 0.06, y0, bw * 0.12, lid_h), light_color.darkened(0.18))

	# наклейка «ХЛАМ»
	var sw := bw * 0.56
	var sh := bh * 0.44
	var sx := x0 + (bw - sw) / 2.0
	var sy := y0 + lid_h + bh * 0.28
	draw_rect(Rect2(sx, sy, sw, sh), light_color.lerp(body_color, 0.75))
	draw_rect(Rect2(sx, sy, sw, sh), light_color, false, 1.5)
	var font := ThemeDB.fallback_font
	var fs := maxi(8, int(sh * 0.5))
	draw_string(font, Vector2(sx, sy + sh * 0.68), "ХЛАМ", HORIZONTAL_ALIGNMENT_CENTER, sw, fs, light_color.lightened(0.45))
