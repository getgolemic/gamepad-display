package main

// Local server hardening.
//
// The app's server only listens on 127.0.0.1, but any website open in the user's browser
// can still send requests to 127.0.0.1. So:
//   - The Host header must be exactly 127.0.0.1:7531 or localhost:7531 (stops DNS rebinding:
//     a site whose name points at 127.0.0.1 still sends its own name as Host).
//   - Anything that changes something (every non-GET request) must come from the app's own
//     pages: it needs the X-Gamepad-Display header, which another site can't add without a
//     CORS preflight that this server never approves, and its Origin / Sec-Fetch-Site must
//     not be another site.
//   - GET pages and data stay open, so the OBS browser sources need nothing special; other
//     sites can't read the answers because no CORS header is ever sent.
//   - Every answer gets a Content-Security-Policy (no remote scripts, no plugins, no framing
//     by other sites) and X-Content-Type-Options: nosniff.

import (
	"errors"
	"fmt"
	"io"
	"io/fs"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strings"
)

// appHeader is added to every request the app's own pages send (gamepad.js wraps fetch).
const appHeader = "X-Gamepad-Display"

const csp = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; " +
	"font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'"

func guard(next http.Handler) http.Handler {
	hosts := map[string]bool{fmt.Sprintf("127.0.0.1:%d", port): true, fmt.Sprintf("localhost:%d", port): true}
	origins := map[string]bool{}
	for h := range hosts {
		origins["http://"+h] = true
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !hosts[strings.ToLower(r.Host)] {
			http.Error(w, "forbidden", 403)
			return
		}
		hd := w.Header()
		hd.Set("X-Content-Type-Options", "nosniff")
		hd.Set("Content-Security-Policy", csp)
		hd.Set("Referrer-Policy", "no-referrer")
		if r.Method != http.MethodGet && r.Method != http.MethodHead {
			o := r.Header.Get("Origin")
			sfs := r.Header.Get("Sec-Fetch-Site")
			if r.Header.Get(appHeader) != "1" || (o != "" && !origins[o]) || (sfs != "" && sfs != "same-origin" && sfs != "none") {
				http.Error(w, "forbidden", 403)
				return
			}
		}
		next.ServeHTTP(w, r)
	})
}

// readCapped reads a file only if it's at most max bytes (skin.json, themes, config…).
func readCapped(p string, max int64) ([]byte, error) {
	f, err := os.Open(p)
	if err != nil {
		return nil, err
	}
	defer f.Close()
	b, err := io.ReadAll(io.LimitReader(f, max+1))
	if err != nil {
		return nil, err
	}
	if int64(len(b)) > max {
		return nil, fmt.Errorf("%s is too big", filepath.Base(p))
	}
	return b, nil
}

var errOutside = errors.New("not allowed")

// openInside opens root/name only if the real file (after following links) is inside root
// and is a file, not a folder (so folders are never listed).
func openInside(root, name string) (*os.File, error) {
	if strings.ContainsAny(name, "\\:\x00") {
		return nil, errOutside
	}
	clean := path.Clean("/" + name)
	if clean == "/" || strings.Contains(clean, "..") {
		return nil, errOutside
	}
	realRoot, err := filepath.EvalSymlinks(root)
	if err != nil {
		return nil, err
	}
	real, err := filepath.EvalSymlinks(filepath.Join(root, filepath.FromSlash(clean)))
	if err != nil {
		return nil, err
	}
	if !strings.HasPrefix(real, realRoot+string(filepath.Separator)) {
		return nil, errOutside
	}
	f, err := os.Open(real)
	if err != nil {
		return nil, err
	}
	if st, err := f.Stat(); err != nil || st.IsDir() {
		f.Close()
		return nil, fs.ErrNotExist
	}
	return f, nil
}
