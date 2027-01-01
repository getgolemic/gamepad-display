package main

// "Update now" for the installed version. Only runs when the user clicks it.
// The installer is downloaded from this project's GitHub release downloads only, checked
// against the sha256 fingerprint GitHub lists for it, then started silently; it closes
// this app, updates it in place (same folder, settings kept) and starts it again.

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

const installerName = "GamepadDisplay-Setup.exe"

// The project lives at github.com/getgolemic/gamepad-display. Its old home
// (Xenyph/gamepad-display) redirects there, so release links from either owner are accepted,
// and nothing else.
var releaseOwners = []string{"getgolemic", "Xenyph"}

// installerPrefixes is a var only so tests can point it at a local server.
var installerPrefixes = ownerPrefixes("/releases/download/")

func ownerPrefixes(suffix string) []string {
	var out []string
	for _, o := range releaseOwners {
		out = append(out, "https://github.com/"+o+"/gamepad-display"+suffix)
	}
	return out
}

func hasAnyPrefix(s string, prefixes []string) bool {
	for _, p := range prefixes {
		if strings.HasPrefix(s, p) {
			return true
		}
	}
	return false
}

// isReleaseDownload: a file attached to one of this project's GitHub releases.
func isReleaseDownload(url string) bool { return hasAnyPrefix(url, installerPrefixes) }

// isReleasePage: a page of this project's GitHub releases.
func isReleasePage(url string) bool { return hasAnyPrefix(url, ownerPrefixes("/releases/")) }

// allowedDownloadHost: GitHub sends release downloads on to its own file hosts; any other
// host in a redirect is refused.
func allowedDownloadHost(host string) bool {
	host = strings.ToLower(host)
	return host == "github.com" || strings.HasSuffix(host, ".githubusercontent.com")
}

const maxInstaller = 300 << 20 // 300 MB

// downloadVerified downloads url into dir and returns the file's path, only if its sha256
// matches digest (hex). Anything that doesn't match is deleted.
func downloadVerified(url, digest, dir string) (string, error) {
	if !isReleaseDownload(url) {
		return "", errors.New("not a Gamepad Display release download")
	}
	if len(digest) != 64 {
		return "", errors.New("GitHub didn't list a fingerprint for the installer")
	}
	req, err := http.NewRequest("GET", url, nil)
	if err != nil {
		return "", err
	}
	req.Header.Set("User-Agent", "GamepadDisplay/"+version)
	client := &http.Client{Timeout: 5 * time.Minute, CheckRedirect: func(r *http.Request, via []*http.Request) error {
		if len(via) > 5 {
			return errors.New("too many redirects")
		}
		if r.URL.Scheme != "https" || !allowedDownloadHost(r.URL.Hostname()) {
			return fmt.Errorf("refused a redirect to %s", r.URL.Host)
		}
		return nil
	}}
	resp, err := client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	if resp.StatusCode != 200 {
		return "", fmt.Errorf("download failed (%s)", resp.Status)
	}
	f, err := os.CreateTemp(dir, "gd-setup-*.part")
	if err != nil {
		return "", err
	}
	part := f.Name()
	h := sha256.New()
	n, err := io.Copy(io.MultiWriter(f, h), io.LimitReader(resp.Body, maxInstaller+1))
	f.Close()
	if err == nil && n > maxInstaller {
		err = errors.New("the download is too big")
	}
	if err == nil && hex.EncodeToString(h.Sum(nil)) != strings.ToLower(digest) {
		err = errors.New("the download doesn't match GitHub's fingerprint")
	}
	if err != nil {
		os.Remove(part)
		return "", err
	}
	dest := filepath.Join(dir, installerName)
	os.Remove(dest)
	if err := os.Rename(part, dest); err != nil {
		os.Remove(part)
		return "", err
	}
	return dest, nil
}

func installUpdate(i updateInfo) {
	fail := func(err error) {
		log.Println("update install:", err)
		i.State, i.Problem = "available", err.Error()
		setUpdate(i)
	}
	dir := filepath.Join(os.TempDir(), "GamepadDisplay-update")
	if err := os.MkdirAll(dir, 0755); err != nil {
		fail(err)
		return
	}
	path, err := downloadVerified(i.Installer, i.Digest, dir)
	if err != nil {
		fail(err)
		return
	}
	i.State = "installing"
	setUpdate(i)
	if err := runInstaller(path, installAllUsers); err != nil {
		fail(err)
		return
	}
	log.Println("update install: installer started, quitting")
	time.Sleep(800 * time.Millisecond) // let the page show "Installing…"
	quitApp()
}
