package main

import (
	"encoding/base64"
	"os"
	"path/filepath"
	"testing"

	"texxer/internal/mesh"
)

func TestExportOnLayoutKeepsUVsInStep(t *testing.T) {
	src, err := os.ReadFile("examples/models/ship.glb")
	if err != nil {
		t.Skip("example model missing")
	}
	path := filepath.Join(t.TempDir(), "m.glb")
	os.WriteFile(path, src, 0o644)

	a := NewApp()
	before, err := a.models.model(path, 512)
	if err != nil {
		t.Fatal(err)
	}
	png := base64.StdEncoding.EncodeToString([]byte("png"))
	if _, err := a.Export(path, 512, "m", "", "", png, "", "", "", nil, 1); err != nil {
		t.Fatal(err)
	}
	// Only the UVs matter here, not the stand-in texture.
	os.Remove(filepath.Join(filepath.Dir(path), "m.png"))

	cached, err := a.models.model(path, 0)
	if err != nil {
		t.Fatal(err)
	}
	file, err := mesh.LoadGLB(path)
	if err != nil {
		t.Fatal(err)
	}
	for i := range file.Tris {
		for c := range 3 {
			for k := range 2 {
				if d := cached.Tris[i].UV[c][k] - file.Tris[i].UV[c][k]; d > 1e-6 || d < -1e-6 {
					t.Fatalf("face %d has other UVs in the cache than in the file", i)
				}
			}
		}
	}
	if after, _ := a.models.model(path, 512); after != before {
		t.Error("the layout was made anew")
	}
}

func TestWriteFile(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "a")
	os.WriteFile(path, []byte("old"), 0o600)
	link := filepath.Join(dir, "link")
	linked := os.Symlink(path, link) == nil
	if !linked {
		link = path
	}

	if err := writeFile(link, []byte("new")); err != nil {
		t.Fatal(err)
	}
	if data, _ := os.ReadFile(path); string(data) != "new" {
		t.Errorf("file holds %q", data)
	}
	if st, _ := os.Lstat(link); linked && st.Mode()&os.ModeSymlink == 0 {
		t.Error("the link was replaced")
	}
	want := 1
	if linked {
		want = 2
	}
	if entries, _ := os.ReadDir(dir); len(entries) != want {
		t.Error("left a temporary file behind")
	}
}

func TestEmptyProjectIsNoNewOne(t *testing.T) {
	path := filepath.Join(t.TempDir(), "p.texxer")
	a := NewApp()
	if _, err := a.LoadProject(path); err != nil {
		t.Error("a missing project should start anew:", err)
	}
	os.WriteFile(path, nil, 0o644)
	if _, err := a.LoadProject(path); err == nil {
		t.Error("an empty project file was taken for a new one")
	}
}
