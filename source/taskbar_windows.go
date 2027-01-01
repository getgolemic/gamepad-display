//go:build windows

package main

// Taskbar identity for the app window. The interface opens in an Edge/Chrome "app" window,
// which Windows files under the browser on the taskbar (the Edge logo, grouped with Edge).
// Once the window is there, this gives it Gamepad Display's own taskbar identity:
//   - AppUserModelID: its own taskbar button, not grouped with the browser
//     (the Store version uses its package's ID, so Windows shows the package icon and name)
//   - relaunch command/icon/name: pinning it starts Gamepad Display, not the browser
//   - the window icon (WM_SETICON): the gamepad logo on the taskbar and in Alt+Tab

import (
	"log"
	"os"
	"runtime"
	"syscall"
	"time"
	"unsafe"
)

var (
	ole32                        = syscall.NewLazyDLL("ole32.dll")
	pCoInitializeEx              = ole32.NewProc("CoInitializeEx")
	pSHGetPropertyStoreForWindow = shell32.NewProc("SHGetPropertyStoreForWindow")
	pEnumWindows                 = user32.NewProc("EnumWindows")
	pGetWindowThreadProcessId    = user32.NewProc("GetWindowThreadProcessId")
	pGetClassNameW               = user32.NewProc("GetClassNameW")
	pGetWindowTextW              = user32.NewProc("GetWindowTextW")
	pIsWindowVisible             = user32.NewProc("IsWindowVisible")
	appIconBig, appIconSmall     uintptr
	iidPropertyStore             = guid{0x886d8eeb, 0x8cf2, 0x4446, [8]byte{0x8d, 0x02, 0xcd, 0xba, 0x1d, 0xbd, 0xcf, 0x99}}
	pkeyAppUserModel             = guid{0x9f4c2855, 0x9f79, 0x4b39, [8]byte{0xa8, 0xd0, 0xe1, 0xd4, 0x2d, 0xe1, 0xd5, 0xf3}}
	enumWindowsCB                = syscall.NewCallback(enumWindowsProc)
	enumFound                    []uintptr
	enumPID                      uint32
)

// desktop AppUserModelID (not the Store version): company.product, no spaces
const appUserModelID = "Keystar.GamepadDisplay"

type guid struct {
	Data1 uint32
	Data2 uint16
	Data3 uint16
	Data4 [8]byte
}

type propertyKey struct {
	Fmtid guid
	Pid   uint32
}

// PROPVARIANT holding a string (VT_LPWSTR). 24 bytes on 64-bit Windows.
type propVariant struct {
	VT         uint16
	r1, r2, r3 uint16
	Ptr        uintptr
	pad        uintptr
}

// tagAppWindow keeps giving the app window (the browser process pid, or any window titled
// "Gamepad Display" of the browser's window class) its taskbar identity: quickly at first,
// then every few seconds, because the browser can reset the icon when the page reloads.
// It stops once the browser process has exited (after at least 20 s, in case the window was
// handed to a browser instance that was already running).
func tagAppWindow(pid int, exited <-chan struct{}) {
	runtime.LockOSThread()
	pCoInitializeEx.Call(0, 2) // COINIT_APARTMENTTHREADED
	loadAppIcons()
	sets := map[uintptr]int{} // how often each window needed it (the browser can put its own back)
	start := time.Now()
	for {
		for _, h := range findAppWindows(uint32(pid)) {
			if currentAUMID(h) != wantedAUMID() {
				err := setTaskbarIdentity(h)
				sets[h]++
				switch {
				case err != nil:
					if sets[h] <= 3 {
						log.Println("taskbar identity:", err)
					}
				case sets[h] == 1:
					log.Println("taskbar identity set on the app window")
				case sets[h] <= 3:
					log.Printf("taskbar identity: the browser replaced it, set again (%d)", sets[h])
				}
			}
			setWindowIcon(h)
		}
		wait := 500 * time.Millisecond
		if time.Since(start) > 20*time.Second {
			select {
			case <-exited:
				return
			default:
			}
			wait = 5 * time.Second
		}
		time.Sleep(wait)
	}
}

func enumWindowsProc(h, _ uintptr) uintptr {
	if v, _, _ := pIsWindowVisible.Call(h); v == 0 {
		return 1
	}
	cls := make([]uint16, 64)
	pGetClassNameW.Call(h, uintptr(unsafe.Pointer(&cls[0])), 64)
	if syscall.UTF16ToString(cls) != "Chrome_WidgetWin_1" {
		return 1
	}
	var pid uint32
	pGetWindowThreadProcessId.Call(h, uintptr(unsafe.Pointer(&pid)))
	title := make([]uint16, 128)
	pGetWindowTextW.Call(h, uintptr(unsafe.Pointer(&title[0])), 128)
	if (enumPID != 0 && pid == enumPID) || syscall.UTF16ToString(title) == "Gamepad Display" {
		enumFound = append(enumFound, h)
	}
	return 1
}

func findAppWindows(pid uint32) []uintptr {
	enumFound, enumPID = nil, pid
	pEnumWindows.Call(enumWindowsCB, 0)
	return enumFound
}

var pPropVariantClear = ole32.NewProc("PropVariantClear")

// wantedAUMID: the Store package's app ID, or the desktop one
func wantedAUMID() string {
	if pfn := packageFamilyName(); storeBuild && pfn != "" {
		return pfn + "!GamepadDisplay"
	}
	return appUserModelID
}

// currentAUMID reads the window's AppUserModelID ("" if it has none or can't be read)
func currentAUMID(h uintptr) string {
	var store uintptr
	if r, _, _ := pSHGetPropertyStoreForWindow.Call(h, uintptr(unsafe.Pointer(&iidPropertyStore)), uintptr(unsafe.Pointer(&store))); r != 0 || store == 0 {
		return ""
	}
	vt := *(*[8]uintptr)(unsafe.Pointer(*(*uintptr)(unsafe.Pointer(store))))
	defer syscall.SyscallN(vt[2], store)
	key := propertyKey{pkeyAppUserModel, 5}
	var v propVariant
	if r, _, _ := syscall.SyscallN(vt[5], store, uintptr(unsafe.Pointer(&key)), uintptr(unsafe.Pointer(&v))); r != 0 { // GetValue
		return ""
	}
	defer pPropVariantClear.Call(uintptr(unsafe.Pointer(&v)))
	if v.VT != 31 || v.Ptr == 0 {
		return ""
	}
	n := 0
	for ; n < 512; n++ {
		if *(*uint16)(unsafe.Pointer(v.Ptr + uintptr(n)*2)) == 0 {
			break
		}
	}
	return syscall.UTF16ToString(unsafe.Slice((*uint16)(unsafe.Pointer(v.Ptr)), n))
}

func setTaskbarIdentity(h uintptr) error {
	var store uintptr
	if r, _, _ := pSHGetPropertyStoreForWindow.Call(h, uintptr(unsafe.Pointer(&iidPropertyStore)), uintptr(unsafe.Pointer(&store))); r != 0 || store == 0 {
		return syscall.Errno(r)
	}
	vt := *(*[8]uintptr)(unsafe.Pointer(*(*uintptr)(unsafe.Pointer(store)))) // IPropertyStore vtable
	release := func() { syscall.SyscallN(vt[2], store) }
	defer release()
	set := func(pid uint32, s string) error {
		p, err := syscall.UTF16PtrFromString(s)
		if err != nil {
			return err
		}
		key := propertyKey{pkeyAppUserModel, pid}
		v := propVariant{VT: 31, Ptr: uintptr(unsafe.Pointer(p))}                                                          // VT_LPWSTR
		if r, _, _ := syscall.SyscallN(vt[6], store, uintptr(unsafe.Pointer(&key)), uintptr(unsafe.Pointer(&v))); r != 0 { // SetValue
			return syscall.Errno(r)
		}
		return nil
	}
	if pfn := packageFamilyName(); storeBuild && pfn != "" {
		// the Store package's own app: Windows shows the package's icon and name
		if err := set(5, wantedAUMID()); err != nil {
			return err
		}
	} else {
		exe, _ := os.Executable()
		// the relaunch properties make pinning the button start Gamepad Display itself
		for _, p := range []struct {
			pid uint32
			val string
		}{{2, `"` + exe + `"`}, {3, exe + ",0"}, {4, "Gamepad Display"}, {5, appUserModelID}} {
			if err := set(p.pid, p.val); err != nil {
				return err
			}
		}
	}
	if r, _, _ := syscall.SyscallN(vt[7], store); r != 0 { // Commit
		return syscall.Errno(r)
	}
	return nil
}

// the gamepad logo from the exe's own icon (resource 1, see app.rc), big and small
func loadAppIcons() {
	mod, _, _ := pGetModuleHandleW.Call(0)
	// IMAGE_ICON=1, LR_DEFAULTCOLOR=0; sizes from the system (SM_CXICON 32 / SM_CXSMICON 16)
	appIconBig, _, _ = pLoadImageW.Call(mod, 1, 1, 32, 32, 0)
	appIconSmall, _, _ = pLoadImageW.Call(mod, 1, 1, 16, 16, 0)
}

func setWindowIcon(h uintptr) {
	const WM_SETICON = 0x0080
	if appIconBig != 0 {
		pPostMessageW.Call(h, WM_SETICON, 1, appIconBig) // ICON_BIG (posted: never waits on the browser)
	}
	if appIconSmall != 0 {
		pPostMessageW.Call(h, WM_SETICON, 0, appIconSmall) // ICON_SMALL
	}
}
