package main

// Gyro / motion sensors (for now: SDL3 pads such as the Joy-Cons).
//
// Only read while the user has a gyro option on (gyroWanted), so the app stays as light as
// before for everyone else. Values are rounded to small steps so the tiny noise of a still
// controller doesn't count as a change (it would otherwise send updates nonstop).

import (
	"encoding/json"
	"math"
	"sync/atomic"
)

// Motion is the shown controller's motion sensors, if it has them and gyro is on.
type Motion struct {
	On bool     `json:"on"`
	G  [3]int16 `json:"g"` // gyro in mrad/s (steps of 10): x = pitch, y = yaw, z = roll (SDL axes)
	A  [3]int16 `json:"a"` // accelerometer in cm/s² (steps of 5), gravity included
}

var gyroOn atomic.Bool

// gyroWantedIn reads the user's choice from the raw config: tilt, arrows and/or aim dot on.
func gyroWantedIn(raw []byte) bool {
	var c struct {
		Gyro struct {
			Tilt   bool `json:"tilt"`
			Aim    bool `json:"aim"`
			Arrows bool `json:"arrows"`
		} `json:"gyro"`
	}
	if json.Unmarshal(raw, &c) != nil {
		return false
	}
	return c.Gyro.Tilt || c.Gyro.Aim || c.Gyro.Arrows
}

func setGyroWanted(raw []byte) { gyroOn.Store(gyroWantedIn(raw)) }

func quant(v float64, step float64) int16 {
	q := math.Round(v/step) * step
	max := math.Floor(32767/step) * step
	if q > max {
		q = max
	} else if q < -max {
		q = -max
	}
	if q == 0 {
		return 0 // no -0
	}
	return int16(q)
}

// motionFrom turns SDL sensor data (gyro rad/s, accel m/s²) into a Motion.
func motionFrom(g, a [3]float32) Motion {
	m := Motion{On: true}
	for i := 0; i < 3; i++ {
		m.G[i] = quant(float64(g[i])*1000, 10)
		m.A[i] = quant(float64(a[i])*100, 5)
	}
	return m
}
