package main

import (
	"encoding/json"
	"sync/atomic"
)

// Tray menu texts in the languages the app offers (web/lang/*.js holds the rest).
// Order: open app, preview overlay, controllers folder, quit.
var trayTexts = map[string][4]string{
	"en": {"Open Gamepad Display", "Preview overlay in browser", "Open controllers folder", "Quit"},
	"fr": {"Ouvrir Gamepad Display", "Aperçu de l'overlay dans le navigateur", "Ouvrir le dossier des manettes", "Quitter"},
	"es": {"Abrir Gamepad Display", "Ver el overlay en el navegador", "Abrir carpeta de mandos", "Salir"},
	"de": {"Gamepad Display öffnen", "Overlay-Vorschau im Browser", "Controller-Ordner öffnen", "Beenden"},
	"it": {"Apri Gamepad Display", "Anteprima overlay nel browser", "Apri cartella controller", "Esci"},
	"ja": {"Gamepad Displayを開く", "ブラウザでオーバーレイをプレビュー", "コントローラーフォルダーを開く", "終了"},
	"zh": {"打开 Gamepad Display", "在浏览器中预览叠加层", "打开手柄文件夹", "退出"},
}

var uiLang atomic.Value // string

func setUILang(raw []byte) {
	var c struct {
		Lang string `json:"lang"`
	}
	_ = json.Unmarshal(raw, &c)
	if _, ok := trayTexts[c.Lang]; !ok {
		c.Lang = "en"
	}
	uiLang.Store(c.Lang)
}

func trayText(i int) string {
	l, _ := uiLang.Load().(string)
	t, ok := trayTexts[l]
	if !ok {
		t = trayTexts["en"]
	}
	return t[i]
}
