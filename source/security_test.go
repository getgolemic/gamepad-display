package main

import (
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func guarded() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) { w.Write([]byte("ok")) })
	return guard(mux)
}

func do(h http.Handler, method, path, host string, hdr map[string]string) *httptest.ResponseRecorder {
	r := httptest.NewRequest(method, path, strings.NewReader("{}"))
	r.Host = host
	for k, v := range hdr {
		r.Header.Set(k, v)
	}
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	return w
}

func TestGuardHost(t *testing.T) {
	h := guarded()
	for host, want := range map[string]int{
		"127.0.0.1:7531": 200, "localhost:7531": 200,
		"evil.com": 403, "evil.com:7531": 403, "127.0.0.1.evil.com:7531": 403, "127.0.0.1:80": 403, "localhost": 403,
	} {
		if got := do(h, "GET", "/overlay", host, nil).Code; got != want {
			t.Errorf("Host %q: %d, want %d", host, got, want)
		}
	}
}

func TestGuardChanges(t *testing.T) {
	h := guarded()
	app := map[string]string{appHeader: "1", "Origin": "http://127.0.0.1:7531", "Sec-Fetch-Site": "same-origin"}
	if got := do(h, "POST", "/api/quit", "127.0.0.1:7531", app).Code; got != 200 {
		t.Fatalf("the app's own POST refused: %d", got)
	}
	cases := map[string]map[string]string{
		"no app header (plain form / another program)": {"Origin": "http://127.0.0.1:7531"},
		"another website":                 {appHeader: "1", "Origin": "https://evil.com", "Sec-Fetch-Site": "cross-site"},
		"cross-site fetch without Origin": {appHeader: "1", "Sec-Fetch-Site": "cross-site"},
		"another local port":              {appHeader: "1", "Origin": "http://127.0.0.1:8080", "Sec-Fetch-Site": "same-site"},
	}
	for name, hdr := range cases {
		if got := do(h, "POST", "/api/quit", "127.0.0.1:7531", hdr).Code; got != 403 {
			t.Errorf("%s: %d, want 403", name, got)
		}
	}
	// GET pages stay open for OBS (no extra header needed)
	if got := do(h, "GET", "/history", "localhost:7531", nil).Code; got != 200 {
		t.Errorf("GET refused: %d", got)
	}
}

func TestGuardHeaders(t *testing.T) {
	w := do(guarded(), "GET", "/", "127.0.0.1:7531", nil)
	if w.Header().Get("X-Content-Type-Options") != "nosniff" || !strings.Contains(w.Header().Get("Content-Security-Policy"), "default-src 'self'") {
		t.Fatalf("security headers missing: %v", w.Header())
	}
	if w.Header().Get("Access-Control-Allow-Origin") != "" {
		t.Fatal("must not allow other origins")
	}
}

func TestSkinFilesStayInside(t *testing.T) {
	setupDirs(t.TempDir(), "")
	defer setupDirs(t.TempDir(), "")
	root := filepath.Join(baseDir, "skins")
	os.MkdirAll(filepath.Join(root, "a"), 0755)
	os.WriteFile(filepath.Join(root, "a", "controller.png"), []byte("png"), 0644)
	secret := filepath.Join(baseDir, "secret.txt")
	os.WriteFile(secret, []byte("secret"), 0644)
	os.Symlink(secret, filepath.Join(root, "a", "link.png"))
	os.Symlink(baseDir, filepath.Join(root, "up"))
	fs := skinFS()
	if f, err := fs.Open("/a/controller.png"); err != nil {
		t.Fatal("normal skin file must open:", err)
	} else {
		f.Close()
	}
	for _, p := range []string{"/../secret.txt", "/a/../../secret.txt", "/a/link.png", "/up/secret.txt", "/a\\..\\..\\secret.txt", "/C:/Windows/win.ini"} {
		if f, err := fs.Open(p); err == nil {
			f.Close()
			t.Errorf("%s must not open", p)
		}
	}
}

func TestReadCapped(t *testing.T) {
	p := filepath.Join(t.TempDir(), "big.json")
	os.WriteFile(p, make([]byte, 2000), 0644)
	if _, err := readCapped(p, 1000); err == nil {
		t.Fatal("too-big file must be refused")
	}
	if b, err := readCapped(p, 4000); err != nil || len(b) != 2000 {
		t.Fatal("small file must be read")
	}
}
