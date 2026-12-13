# NADIR · 垂城

[**Play in your browser**](https://chuwd19.github.io/nadir/) · [简体中文](README.zh-CN.md)

A vertical city built in Three.js. Ride a glass lift through the clouds to Meridian, then follow the freight line down to Bellwater, where the canal glows 3,200 metres beneath the market.

![NADIR title screen above the Aperture](docs/title.jpg)

## Run locally

Use Node.js 22.12 or newer, npm, and a WebGL 2 browser with hardware acceleration.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose **Enter the City** for the street-level entrance, **City Atlas** to pick a starting point, or **Auto City View** to follow the camera through the city. The first click enables audio. The game opens in Simplified Chinese. Choose **EN** on the title screen to switch to English. Your choice is saved in this browser.

Add `#walk`, `#meridian` or `#bellwater` to the URL for a direct entrance. The game generates architecture, movement and sound in the browser. Preferences and parked cars are stored locally when browser storage is available.

## A first trip

Start in Meridian. Follow the bridges towards the mechanical sun and aim at the brass console in Solar Court. Press **E** to send a pulse of light down to Bellwater. Ride the lift down in the same session to see the canal respond.

| Controls | Action |
| --- | --- |
| Click the scene · Esc | Capture the mouse · release it and open settings |
| WASD · Shift | Walk or steer · run or boost |
| Mouse or arrow keys | Look around |
| E or captured left click · Q | Interact · alternate lift stop or service |
| Tab | Open the atlas, inspect levels and place a beacon |
| G · J | Locate a car or berth · launch or land the jetpack |
| Space / X · Z | Ascend / descend in flight · slow down |
| V · E or P | Change flight camera · dock above an available pad |
| C · Space on tour | Switch modes · pause the tour and look around |
| M · H · F | Mute audio · hide the interface · toggle fullscreen |

On touchscreens, use the lower-left stick to move, drag elsewhere to look, and tap the contextual buttons to interact.

## Build and test

| Command | Result |
| --- | --- |
| `npm run build` | Builds the static site in `dist/` and a self-contained `NADIR.html` that opens offline |
| `npm run preview` | Serves the production build locally |
| `npm test` | Builds first, then checks route clearance, walking, lifts, flight, atlas starts, languages, offline playback and static hosting under a subpath |

Every push to the main branch [builds and deploys the game](.github/workflows/pages.yml) to GitHub Pages. For static hosting, publish the **contents of `dist/`** together. Relative URLs support deployment beneath a repository name. For a one-file copy, use the generated `NADIR.html`.

Browser tests use Playwright and a local installation of Google Chrome with WebGL 2. To use Playwright's Chromium, run `npx playwright install chromium` and set the environment variable `BROWSER_CHANNEL=chromium` before testing. Run `npm run test:geometry` for the browser-free clearance check.

## Source guide

| Directory or module | Responsibility |
| --- | --- |
| [src/main.js](src/main.js) | Scene assembly and render loop |
| [src/meridian.js](src/meridian.js), [src/strata.js](src/strata.js), [src/bellwater.js](src/bellwater.js) | Upper city, vertical seam and lower districts |
| [src/street/](src/street/) | Walkable geometry, interiors, people, transit and street audio |
| [src/air/](src/air/) | Vehicles, jetpack, collision checks and docking |
| [src/journey.js](src/journey.js), [src/atlas.js](src/atlas.js) | Cinematic camera, arrival points and the interactive map |
| [src/prelude.js](src/prelude.js), [src/locale.js](src/locale.js) | Menu, preferences and localization |
| [src/sound.js](src/sound.js) | Synthesized score and city ambience |
| [checks/](checks/) | Geometry and browser tests |

Three.js and the bundled fonts have separate licenses. See [third-party notices](THIRD_PARTY.md).
