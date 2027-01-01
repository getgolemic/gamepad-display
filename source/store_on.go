//go:build store

package main

// storeBuild: this exe is the Microsoft Store version (go build -tags store). The Store installs
// and updates it, so the app's own update check and installer are switched off, and the user's
// files live in the app's Store data folder.
const storeBuild = true
