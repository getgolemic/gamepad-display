//go:build windows

package main

import (
	"path/filepath"
	"syscall"
	"unsafe"
)

// packageFamilyName is the Store package's family name when the app runs from its MSIX
// package, or "" when it doesn't (portable, installer, or the Store exe started by hand).
func packageFamilyName() string {
	p := syscall.NewLazyDLL("kernel32.dll").NewProc("GetCurrentPackageFamilyName")
	if p.Find() != nil {
		return "" // Windows 7/8: no packages
	}
	var n uint32 = 256
	buf := make([]uint16, n)
	r, _, _ := p.Call(uintptr(unsafe.Pointer(&n)), uintptr(unsafe.Pointer(&buf[0])))
	if r != 0 { // APPMODEL_ERROR_NO_PACKAGE (15700) or another error
		return ""
	}
	return syscall.UTF16ToString(buf)
}

// storeDataDir: the Store version keeps the user's files in its own data folder
// (%LOCALAPPDATA%\Packages\<family name>\LocalState), which Explorer can open and which
// Windows removes on uninstall. Run outside its package, it uses the installed version's folder.
func storeDataDir(localAppData string) string {
	if localAppData == "" {
		return ""
	}
	if pfn := packageFamilyName(); pfn != "" {
		return filepath.Join(localAppData, "Packages", pfn, "LocalState")
	}
	return filepath.Join(localAppData, "GamepadDisplay")
}
