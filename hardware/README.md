# Hardware

> **Design phase.** No physical prototype has been built yet. Part choices are planned, not final.

## Planned bill of materials

| Block | Part (planned) | Role |
|---|---|---|
| Controller | ESP32-S3 | Local decision, no cloud dependency |
| Alcohol sensor | Platinum fuel cell + amplifier | Ethanol-selective BAC measurement |
| Anti-cheat | NTC thermistor | Breath temperature (33.5–36.5 °C) |
| Anti-cheat | Differential pressure sensor | Continuous lung airflow |
| Interlock | 40A solid-state relay, opto-isolated | Series cut on starter solenoid (Terminal 50) |
| Emergency | Quectel LTE Cat-M1 modem + eSIM, GNSS | SMS with location, independent of the driver's phone |
| Power | 12 V → 3.3 V regulator | From the vehicle battery |

## Coming next

- KiCad schematic (`hardware/kicad/`)
- Final BOM with part numbers
