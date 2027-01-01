package main

import "syscall"

// Load Windows DLLs (xinput, hid, setupapi, user32, shell32…) only from System32, never from
// the app's own folder or the current folder, so a DLL dropped next to the exe (for example
// in Downloads) can't be loaded in their place. SDL3.dll is still loaded, by its full path
// next to the exe (sdl_windows.go).
//
// This file's name sorts before input_windows.go, so this runs before any DLL is loaded.
func init() {
	const loadLibrarySearchSystem32 = 0x00000800
	k32 := syscall.MustLoadDLL("kernel32.dll") // a KnownDLL: always the system copy
	if p, err := k32.FindProc("SetDefaultDllDirectories"); err == nil {
		p.Call(loadLibrarySearchSystem32)
	}
}
