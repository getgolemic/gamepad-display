//go:build !windows

package main

import "path/filepath"

func storeDataDir(localAppData string) string {
	if localAppData == "" {
		return ""
	}
	return filepath.Join(localAppData, "GamepadDisplay")
}
