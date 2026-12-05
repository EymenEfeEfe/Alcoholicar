# AlcoholiCar

**An open-source ignition interlock that cuts the starter line before a drunk driver can turn the key.**

AlcoholiCar is a breath-analysis module wired in series with a car's starter solenoid (Terminal 50). The driver blows into it before starting the engine. If the measured blood alcohol is at or above **0.050 %**, a 40A relay keeps the starter circuit open and an onboard LTE modem sends an emergency SMS with the car's location. A dual-sensor gate (breath temperature + continuous airflow) blocks balloon and pump tricks.

> **Status: design & simulation phase.** No physical prototype exists yet. The firmware is a draft and the hardware is a planned bill of materials. Contributions and reviews are welcome.

## Repository layout

| Folder | What's inside |
|---|---|
| [`firmware/`](firmware/) | ESP32-S3 firmware draft (PlatformIO, Arduino) |
| [`hardware/`](hardware/) | Planned parts and wiring; KiCad schematic coming |
| [`src/`](src/) | Project website with an interactive test bench, wiring schematic and 3D driving simulator |
| [`docs/`](docs/) | Design notes |

## How it works

1. **Anti-cheat gate:** breath temperature must be 33.5–36.5 °C with 2 s of continuous airflow.
2. **Measurement:** a platinum fuel cell responds selectively to ethanol.
3. **Decision (local, no cloud):** below the limit the relay closes and the car can start; at or above it the starter stays blocked and an LTE SMS goes out.
4. **Fail-safe:** the relay is open by default; any fault keeps the starter blocked.

## Run the website

```bash
npm install
npm run dev
```

Open http://localhost:3000. `npm run check:design` runs browser checks on a built preview (`npm run build && npx vite preview --port 4173`).

## Build the firmware

```bash
pip install platformio
cd firmware && pio run
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE)
