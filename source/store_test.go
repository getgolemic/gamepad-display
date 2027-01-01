//go:build store

package main

import (
	"os"
	"path/filepath"
	"testing"
)

func TestStoreDirs(t *testing.T) {
	exe, local := t.TempDir(), t.TempDir()
	// an install.ini left next to the exe must not matter: the Store version is never "installed"
	os.WriteFile(filepath.Join(exe, "install.ini"), []byte("mode=all\n"), 0o644)
	setupDirs(exe, local)
	if installed || installAllUsers {
		t.Fatalf("store build must not act as the installer version: installed=%v all=%v", installed, installAllUsers)
	}
	if appDir != exe {
		t.Fatalf("bundled skins come from the package folder: appDir=%s", appDir)
	}
	if baseDir == exe || baseDir == "" {
		t.Fatalf("the user's files must not go into the (read-only) package folder: baseDir=%s", baseDir)
	}
	if d := skinDirs(); len(d) != 2 || d[0] != filepath.Join(baseDir, "skins") || d[1] != filepath.Join(exe, "skins") {
		t.Fatalf("skin folders: %v", d)
	}
}

func TestStoreNoUpdates(t *testing.T) {
	initUpdates([]byte(`{"updates":"auto"}`))
	if s := getUpdate().State; s != "store" {
		t.Fatalf("state %q, want store", s)
	}
	if startUpdateCheck() {
		t.Fatal("the Store version must never check GitHub for updates")
	}
}
