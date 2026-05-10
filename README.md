# VIGIL-HELIO Console

Framework-free Vanilla JavaScript demo for a simulated MAGPIE solar-instrument operations console, inspired by the upcoming ESA Vigil mission. The app runs locally in the browser and generates all telemetry, science, alert, image and command data on the client.

## Run

Open `index.html` directly, or serve the folder locally:

```bash
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173/`.

## Covered

- Live mission, telemetry and science simulation
- Telemetry status evaluation with short sparkline history
- Solar activity monitor and simulated image products
- Active alerts and operations log with repeat handling
- Command draft, preview, validation, safety confirmation and simulated lifecycle
- Pause, resume and reset controls
- Desktop and mobile responsive single-page dashboard

## Requirement Notes

The current portfolio demo covers the core functional requirements from `docs/requirements.md`: live data, status lights, histories, image viewer, data-product switching, command preparation and validation, operations log, active alerts, and simulation controls.

Open or intentionally limited items:

- Scenario selection is simulated through recurring anomaly windows, but there is no explicit scenario selector yet.
- Commands are fully local simulations; there is no backend or external communication.
- Scientific image rendering is technical and plausible, not physically accurate.
