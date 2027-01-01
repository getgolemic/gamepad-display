package main

import "testing"

func TestMotionFromSensors(t *testing.T) {
	// gyro rad/s -> mrad/s in steps of 10; accel m/s² -> cm/s² in steps of 5
	m := motionFrom([3]float32{0.1234, -2.0, 0.004}, [3]float32{0.02, 9.8066, -0.33})
	if !m.On || m.G != [3]int16{120, -2000, 0} || m.A != [3]int16{0, 980, -35} {
		t.Fatalf("got %+v", m)
	}
	// out of range values are clipped, not wrapped
	m = motionFrom([3]float32{100, -100, 0}, [3]float32{1000, 0, 0})
	if m.G[0] != 32760 || m.G[1] != -32760 || m.A[0] != 32765 {
		t.Fatalf("clipping: %+v", m)
	}
	// tiny noise stays zero, so a still controller sends nothing new
	if a, b := motionFrom([3]float32{0.004, 0.003, -0.004}, [3]float32{0, 9.81, 0}), motionFrom([3]float32{-0.004, 0, 0.002}, [3]float32{0.01, 9.80, 0.02}); a != b {
		t.Fatalf("noise changed the state: %+v vs %+v", a, b)
	}
}

func TestGyroWanted(t *testing.T) {
	for raw, want := range map[string]bool{
		`{}`: false, `{"gyro":{"tilt":false,"aim":false}}`: false,
		`{"gyro":{"tilt":true}}`: true, `{"gyro":{"aim":true}}`: true, `{"gyro":{"arrows":true}}`: true, `not json`: false,
	} {
		if got := gyroWantedIn([]byte(raw)); got != want {
			t.Errorf("%s: %v, want %v", raw, got, want)
		}
	}
}
