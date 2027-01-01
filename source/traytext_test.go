package main

import "testing"

func TestTrayText(t *testing.T) {
	for _, c := range []struct{ cfg, want string }{
		{`{"lang":"fr"}`, "Quitter"},
		{`{"lang":"ja"}`, "終了"},
		{`{"lang":"zz"}`, "Quit"},
		{`{}`, "Quit"},
		{`not json`, "Quit"},
	} {
		setUILang([]byte(c.cfg))
		if got := trayText(3); got != c.want {
			t.Errorf("%s: got %q want %q", c.cfg, got, c.want)
		}
	}
	for l, tx := range trayTexts {
		for i, s := range tx {
			if s == "" {
				t.Errorf("%s[%d] empty", l, i)
			}
		}
	}
}
