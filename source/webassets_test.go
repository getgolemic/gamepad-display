package main

import (
	"io/fs"
	"regexp"
	"strings"
	"testing"
)

// Every font and image the pages' CSS points to must be built into the exe.
// (A build from an incomplete copy of the source once shipped without the theme fonts.)
func TestCSSAssetsEmbedded(t *testing.T) {
	re := regexp.MustCompile(`url\("?(/(?:fonts|img)/[^")?]+)`)
	files, err := fs.Glob(webFS, "web/*.css")
	if err != nil || len(files) == 0 {
		t.Fatalf("no CSS found: %v", err)
	}
	fonts := 0
	for _, f := range files {
		b, err := fs.ReadFile(webFS, f)
		if err != nil {
			t.Fatal(err)
		}
		for _, m := range re.FindAllStringSubmatch(string(b), -1) {
			if _, err := fs.Stat(webFS, "web"+m[1]); err != nil {
				t.Errorf("%s uses %s, which is not in web/", f, m[1])
			}
			if strings.HasPrefix(m[1], "/fonts/") {
				fonts++
			}
		}
	}
	if fonts == 0 {
		t.Error("no fonts found in the CSS: check the pattern")
	}
}
