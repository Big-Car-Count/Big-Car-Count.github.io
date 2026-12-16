# The Big Car Count

A progressive web app (PWA) for crowd-sourcing the home locations of vehicles in the UK. Participants type in the number plate of a parked vehicle and tap where it is parked. The app records the time and the device's location, then uploads the observation.

Part of the [CARS project](https://environment.leeds.ac.uk/dir-record/research-projects/1794/cars-connecting-administrative-vehicle-data-for-research-on-sustainable-transport) at the University of Leeds. Live at <https://bigcarcount.co.uk>.

## Structure

| Path | Purpose |
| --- | --- |
| `index.html` | Survey page |
| `about/`, `about/consent/`, `about/register/` | Instructions, consent form, prize-draw registration |
| `stats/` | Personal observation count, stars and prize-draw details |
| `css/main.css` | All styles |
| `js/main.js` | Cookies (device ID, consent, count), toast messages, app version |
| `js/core.js` | Plate validation, geolocation, dialogs |
| `js/db.js` | IndexedDB queue and upload to Google Apps Script |
| `js/register.js`, `js/stars.js` | Registration form and stats page |
| `sw.js` | Service worker (offline support) |

There is no build step. The site is plain HTML, CSS and JavaScript.

## Data flow

1. Each observation is saved to an IndexedDB queue on the device.
2. Every 3 seconds, while online, the oldest queued observation is sent to the Google Apps Script endpoint (`UPLOAD_URL` in `js/db.js`). It is deleted from the queue once the server replies `success`.
3. Prize-draw registration sends the email address and device ID to a separate Apps Script endpoint (`REGISTER_URL` in `js/register.js`).

## Running locally

Serve the folder from its root, because the paths are absolute:

```sh
npx serve .
# or
python -m http.server 8000
```

Geolocation and service workers need `localhost` or HTTPS.

## Releasing

- Bump `CACHE_NAME` in `sw.js` whenever you change any file. That way installed copies clear their old cache.
- Bump `APP_VERSION` in `js/main.js`.
- The site is deployed with GitHub Pages (see `CNAME`).
