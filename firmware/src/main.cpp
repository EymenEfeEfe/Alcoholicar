// AlcoholiCar MK1: ignition interlock firmware (DRAFT)
// Not tested on hardware. Thresholds and pins live in config.h.
//
// Flow:
//   IDLE -> driver starts blowing -> SAMPLING (anti-cheat gate: temperature + continuous flow)
//   -> DECIDE: BAC < limit -> close relay (starter allowed)
//              BAC >= limit -> keep relay open, send LTE emergency SMS
//   Relay defaults to OPEN (starter blocked) on boot and on any fault.

#include <Arduino.h>
#include "config.h"
#include "sensors.h"

enum class State { Idle, Sampling, Allowed, Locked };

static State state = State::Idle;
static uint32_t blowStartMs = 0;
static uint32_t lastActivityMs = 0;
static float peakBac = 0.0f;

HardwareSerial lte(1);

static void setStarterAllowed(bool allowed) {
  digitalWrite(PIN_RELAY, allowed ? HIGH : LOW);
}

static bool isHumanBreath(const BreathSample& s) {
  return s.tempC >= BREATH_TEMP_MIN_C && s.tempC <= BREATH_TEMP_MAX_C && s.flowPa >= MIN_FLOW_PA;
}

static void sendEmergencySms(float bac) {
  // Quectel AT command sequence; GNSS position to be appended once the modem is wired.
  lte.println("AT+CMGF=1");
  delay(200);
  lte.printf("AT+CMGS=\"%s\"\r", EMERGENCY_PHONE);
  delay(200);
  lte.printf("AlcoholiCar: ignition locked, measured BAC %.3f%%.", bac);
  lte.write(0x1A); // Ctrl+Z sends the message
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_RELAY, OUTPUT);
  setStarterAllowed(false); // fail-safe default
  lte.begin(115200, SERIAL_8N1, PIN_LTE_RX, PIN_LTE_TX);
  lastActivityMs = millis();
  Serial.println("AlcoholiCar MK1 ready: blow to start");
}

void loop() {
  const uint32_t now = millis();
  const BreathSample s = readBreath();

  switch (state) {
    case State::Idle:
      if (s.flowPa >= MIN_FLOW_PA) {
        state = State::Sampling;
        blowStartMs = now;
        peakBac = 0.0f;
        lastActivityMs = now;
      } else if (now - lastActivityMs > IDLE_SLEEP_MS) {
        esp_deep_sleep_start(); // wake source (ignition line) to be configured
      }
      break;

    case State::Sampling:
      if (!isHumanBreath(s)) {
        Serial.println("Rejected: not a continuous human breath (balloon/pump?)");
        state = State::Idle;
        break;
      }
      peakBac = max(peakBac, s.bacPercent);
      if (now - blowStartMs >= REQUIRED_BLOW_MS) {
        if (peakBac < BAC_LIMIT_PERCENT) {
          setStarterAllowed(true);
          state = State::Allowed;
          Serial.printf("Pass: BAC %.3f%%, starter allowed\n", peakBac);
        } else {
          setStarterAllowed(false);
          sendEmergencySms(peakBac);
          state = State::Locked;
          Serial.printf("Locked: BAC %.3f%%, SMS sent\n", peakBac);
        }
      }
      break;

    case State::Allowed:
    case State::Locked:
      // Reset handled by ignition-off detection (to be wired).
      break;
  }

  delay(20);
}
