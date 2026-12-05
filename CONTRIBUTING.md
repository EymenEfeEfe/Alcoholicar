# Contributing to AlcoholiCar

Thanks for helping! The project is in its design phase, so reviews and ideas count as much as code.

## Good places to start

- **Firmware:** sensor calibration curves (`firmware/src/sensors.h`, marked `TODO`), ignition-off detection, deep-sleep wake source.
- **Hardware:** KiCad schematic, part selection with real part numbers, power supply design for a 12 V automotive environment.
- **Website:** accessibility, translations (TR / EN / DE in `src/locales.ts`).

## How to contribute

1. Open an issue describing what you want to change.
2. Fork the repo and create a branch.
3. Keep pull requests small and explain *why* in the description.
4. For website changes, run `npm run lint` and `npm run check:design`.

## Safety note

This device interacts with a vehicle's starter circuit. Never test firmware on a real car without a proper bench setup and fuses.
