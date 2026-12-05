#pragma once
// AlcoholiCar MK1: pin map and thresholds.
// Values mirror the web simulator; they are design targets, not measured on hardware yet.

// ---- Pins (ESP32-S3) ----
constexpr int PIN_FUEL_CELL   = 4;   // ADC1: Pt fuel-cell amplifier output (mV)
constexpr int PIN_NTC         = 5;   // ADC1: breath temperature (NTC divider)
constexpr int PIN_PRESSURE    = 6;   // ADC1: differential pressure sensor
constexpr int PIN_RELAY       = 16;  // 40A SSR control, opto-isolated. HIGH = starter allowed
constexpr int PIN_LTE_TX      = 17;  // UART to Quectel LTE Cat-M1 modem
constexpr int PIN_LTE_RX      = 18;

// ---- Decision thresholds ----
constexpr float BAC_LIMIT_PERCENT     = 0.050f; // lock at or above this
constexpr float BREATH_TEMP_MIN_C     = 33.5f;  // human breath window
constexpr float BREATH_TEMP_MAX_C     = 36.5f;
constexpr float MIN_FLOW_PA           = 150.0f; // TODO: calibrate on the real sensor
constexpr uint32_t REQUIRED_BLOW_MS   = 2000;   // continuous airflow needed
constexpr uint32_t IDLE_SLEEP_MS      = 30000;  // deep sleep after ignition-off idle

// ---- Emergency contact (set per vehicle) ----
constexpr const char* EMERGENCY_PHONE = "+900000000000"; // placeholder
