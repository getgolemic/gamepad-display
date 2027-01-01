package main

import (
	"encoding/binary"
	"math"
	"testing"
)

func sonyReport(id byte, size, gyroAt int, g, a [3]int16) []byte {
	r := make([]byte, size)
	r[0] = id
	for i := 0; i < 3; i++ {
		binary.LittleEndian.PutUint16(r[gyroAt+i*2:], uint16(g[i]))
		binary.LittleEndian.PutUint16(r[gyroAt+6+i*2:], uint16(a[i]))
	}
	return r
}

func TestParseSonyMotion(t *testing.T) {
	// 16 raw = 1 °/s, 8192 raw = 1 g
	g := [3]int16{16 * 90, -16 * 45, 0}
	a := [3]int16{0, 8192, -4096}
	for name, c := range map[string]struct {
		kind int
		r    []byte
	}{
		"DualSense / Edge USB": {5, sonyReport(0x01, 64, 16, g, a)},
		"DualSense / Edge BT":  {5, sonyReport(0x31, 78, 17, g, a)},
		"DualShock 4 USB":      {4, sonyReport(0x01, 64, 13, g, a)},
		"DualShock 4 BT":       {4, sonyReport(0x11, 78, 15, g, a)},
	} {
		m, ok := parseSonyMotion(c.kind, c.r)
		if !ok || !m.On {
			t.Fatalf("%s: not read", name)
		}
		wantG := [3]int16{quant(90*math.Pi/180*1000, 10), quant(-45*math.Pi/180*1000, 10), 0}
		wantA := [3]int16{0, 980, -490}
		if m.G != wantG || m.A != wantA {
			t.Errorf("%s: got %+v, want G %v A %v", name, m, wantG, wantA)
		}
	}
	if _, ok := parseSonyMotion(5, make([]byte, 10)); ok {
		t.Error("the short Bluetooth report has no motion data")
	}
}
