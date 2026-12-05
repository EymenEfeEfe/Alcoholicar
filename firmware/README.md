# Firmware (ESP32-S3)

> **Draft.** This code has not been run on hardware yet. Sensor conversion curves are placeholders marked `TODO`.

Decision logic matches the web simulator:

| Step | Rule |
|---|---|
| Anti-cheat gate | Breath temperature 33.5–36.5 °C **and** continuous airflow for 2 s |
| Pass | BAC < 0.050 % closes the 40A relay on Terminal 50 (starter allowed) |
| Lock | BAC ≥ 0.050 % keeps the relay open and sends an LTE emergency SMS |
| Fail-safe | Relay is open on boot and on any fault |
| Power | Deep sleep after 30 s idle |

Pins and thresholds are in [`src/config.h`](src/config.h).

## Build

```bash
pip install platformio
cd firmware
pio run
```
