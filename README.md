# Simple Car Card

A compact [Home Assistant](https://www.home-assistant.io/) dashboard card for a car. Every sensor and control is optional, so the card stays small and only shows what you connect.

## What it can show

Leave any of these out.

| Option | Entity | What you get |
| --- | --- | --- |
| Battery level | `sensor` | Percent and a short bar |
| Battery range | `sensor` | Remaining range, with its unit |
| Charging | `binary_sensor` or `sensor` | Charging / not charging |
| Charger power | `sensor` | Power while charging, for example `7.4 kW` |
| Inside temperature | `sensor` | Cabin temperature |
| Odometer | `sensor` | Distance |
| Location | `device_tracker`, `sensor`, `person`, or `zone` | Home, Away, a zone, or an address |
| Steering wheel warmer | `switch` or `input_boolean` | A toggle |
| Climate | `climate` | On/off, setpoint, minus and plus |
| Honk | `button`, `input_button`, or `script` | A button |
| Background picture | — | Upload in the card editor, or a `/local/` or `https` path |

Tapping the temperature opens the normal Home Assistant climate dialog.

## Install with HACS

1. Open **HACS → Frontend**.
2. Open the menu and choose **Custom repositories**.
3. Add `https://github.com/RunarG3/simple-car-card` with category **Lovelace**.
4. Install **Simple Car Card**.
5. Refresh the browser.
6. Edit the dashboard, add a card, and search for **Simple Car Card**.

## Install by hand

1. Copy [`simple-car-card.js`](./simple-car-card.js) to `config/www/simple-car-card.js`.
2. Go to **Settings → Dashboards → ⋮ → Resources → Add resource**.
3. URL: `/local/simple-car-card.js`
4. Resource type: **JavaScript module**.
5. Refresh the browser and add the card.

## Configuration

Everything except the card type is optional.

```yaml
type: custom:simple-car-card
name: Night
image: /local/car.jpg
battery_level: sensor.car_battery_level
battery_range: sensor.car_range
charging: binary_sensor.car_charging
charger_power: sensor.car_charger_power
inside_temperature: sensor.car_inside_temperature
odometer: sensor.car_odometer
location: device_tracker.car
steering_wheel_heater: switch.car_steering_wheel_heater
climate: climate.car
honk: button.car_honk
```

### Background picture

In the visual editor, **Upload photo** resizes the picture and stores a small copy in the dashboard so the card stays light.

For a sharper photo, copy the image to `config/www/car.jpg` and set:

```yaml
image: /local/car.jpg
```

`https://…` links work too.

### Honk

The button calls the service that matches the entity:

- `button` → `button.press`
- `input_button` → `input_button.press`
- `script` → `script.turn_on`

### Steering wheel warmer

`switch` entities are toggled. `input_boolean` is toggled the same way. The button lights up while the switch is on.

## Notes

The card is one file. It does not need a build step. After you change the resource, refresh with a cache bypass if the old card is still showing.
