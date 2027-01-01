package main

import "testing"

func TestSameDevices(t *testing.T) {
	a := []Device{{"x0", "Xbox"}, {"s:Joy-Con", "Joy-Con"}}
	if !sameDevices(a, append([]Device(nil), a...)) {
		t.Fatal("equal lists reported different")
	}
	if sameDevices(a, a[:1]) || sameDevices(a, []Device{{"x0", "Xbox"}, {"s:Pro", "Pro"}}) || sameDevices(nil, a) {
		t.Fatal("different lists reported equal")
	}
	if !sameDevices(nil, []Device{}) {
		t.Fatal("empty lists should match")
	}
}
