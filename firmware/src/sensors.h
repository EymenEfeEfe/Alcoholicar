#pragma once
#include <Arduino.h>
#include "config.h"

struct BreathSample {
  float bacPercent;  // blood alcohol estimate, %
  float tempC;       // breath temperature
  float flowPa;      // differential pressure
};

// Conversion curves are placeholders until the sensors are calibrated.
inline float readBacPercent() {
  const float mv = analogReadMilliVolts(PIN_FUEL_CELL);
  return mv * 0.0001f;               // TODO: fuel-cell calibration curve
}

inline float readBreathTempC() {
  const float mv = analogReadMilliVolts(PIN_NTC);
  return 20.0f + (mv - 1000.0f) * 0.02f; // TODO: NTC Steinhart-Hart
}

inline float readFlowPa() {
  const float mv = analogReadMilliVolts(PIN_PRESSURE);
  return mv * 0.25f;                 // TODO: sensor datasheet scale
}

inline BreathSample readBreath() {
  return { readBacPercent(), readBreathTempC(), readFlowPa() };
}
