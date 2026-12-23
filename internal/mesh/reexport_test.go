package mesh

import (
	"math"
	"os"
	"testing"
)

func TestReexportDropsOwnMaps(t *testing.T) {
	src, err := os.ReadFile("../../examples/models/ship_unique.glb")
	if err != nil {
		t.Skip("example model missing")
	}
	png := []byte("png")
	files := &TextureFiles{Color: "a.png", Emissive: "a_emissive.png", AO: "a_ao.png"}
	first, err := WithTexture(src, Textures{Color: png, Emissive: png, AO: png, EmissiveStrength: 3, Files: files}, "albedo")
	if err != nil {
		t.Fatal(err)
	}
	albedo := func(glb []byte) map[string]any {
		doc, _, err := rawGLB(glb)
		if err != nil {
			t.Fatal(err)
		}
		return doc["materials"].([]any)[0].(map[string]any)
	}
	if m := albedo(first); m["emissiveTexture"] == nil || m["occlusionTexture"] == nil || m["extensions"] == nil {
		t.Fatal("first export misses maps")
	}

	dim, err := WithTexture(first, Textures{Color: png, Emissive: png, EmissiveStrength: 0.8, Files: files}, "albedo")
	if err != nil {
		t.Fatal(err)
	}
	if m := albedo(dim); m["extensions"] != nil || m["emissiveTexture"] == nil {
		t.Error("the old emissive strength stayed")
	}

	off, err := WithTexture(first, Textures{Color: png, Files: files}, "albedo")
	if err != nil {
		t.Fatal(err)
	}
	if m := albedo(off); m["emissiveTexture"] != nil || m["emissiveFactor"] != nil || m["occlusionTexture"] != nil {
		t.Error("maps turned off stayed linked")
	}

	// The model's own occlusion stays.
	own, _ := WithTexture(src, Textures{Color: png, Occlusion: png}, "albedo")
	again, err := WithTexture(own, Textures{Color: png}, "albedo")
	if err != nil {
		t.Fatal(err)
	}
	if albedo(again)["occlusionTexture"] == nil {
		t.Error("the model's own occlusion was dropped")
	}
}

func TestDripGridFindsAllEdges(t *testing.T) {
	m, err := LoadGLB("../../examples/models/ship.glb")
	if err != nil {
		t.Skip("example model missing")
	}
	diag := m.Max.Sub(m.Min).Len()
	length, reach := 0.25*diag, dripReach*diag
	fine := dripGrid(sharpEdges(m.Tris, 30, diag*1e-5), length, reach)
	all := &edgeGrid{cell: math.Inf(1), cells: map[[3]int64][]int{}, edges: fine.edges}
	for i := range fine.edges {
		all.cells[all.key(Vec{})] = append(all.cells[all.key(Vec{})], i)
	}

	samples := rasterize(m, BakeOptions{W: 128, H: 128})
	for _, s := range samples {
		all.cells[all.key(s.p)] = all.cells[all.key(Vec{})]
		if a, b := fine.drip(s.p, s.n, length, reach), all.drip(s.p, s.n, length, reach); a != b {
			t.Fatalf("drip at %v is %v, want %v", s.p, a, b)
		}
	}
}
