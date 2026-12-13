# Athar · Islamic History in Motion

Athar tells stories from Islamic history through interactive scenes, animated maps and notes linked to the historical accounts. The first story follows the road to Badr in 2 AH (624 CE).

![The morning at Badr, with figures descending the ridge and an interactive timeline below](media/badr.jpg)

## Explore Badr

The film runs for 6 minutes and 20 seconds across 12 scenes. Play continuously or choose **Step through** to explore at your own pace. Open the book to see sources for the current scene. The illustrated atlas offers a separate map view and a shorter timeline.

| Control | Action |
| --- | --- |
| Space | Pause or resume playback, or advance in step mode |
| Left and right arrows | Return to the previous passage or go forward |
| Drag, scroll, R | Orbit, zoom and reset the live 3D camera |
| M | Toggle sound |
| Sliders | Replay selected transitions and compare the sizes of the two groups |

One marker represents one person in the army comparison. The viewer can select either 313 or 319 for the Muslim group. The notes explain which account each figure follows. Computers without WebGL 2 use a recorded camera path with interactive navigation and a separate count comparison.

## Run a local preview

The site is already built. From the repository root, run the following command with Python 3.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory docs
```

Open [the film](http://127.0.0.1:8080/), [the morning descent](http://127.0.0.1:8080/badr/?scene=7&passage=2) or [the atlas](http://127.0.0.1:8080/badr/atlas.html). The film, atlas and audio use local assets. Links to external sources require an internet connection.

## Edit a story

- `docs/index.html` opens the first story and preserves scene links. Each story has a folder under `docs/`. Future stories can use their own paths alongside `badr/`.
- `docs/badr/story.js` holds scene notes and sources. `passages.js` controls the captions, timings and movement. `film.js` handles playback and navigation.
- `src/badr/` contains the Three.js scene, terrain, people, caravan and camera paths. The browser loads the compiled `docs/badr/valley.js`.
- The film uses `docs/badr/assets/film-score.m4a`. The mixer in `mix.js` uses the timings in `score.js` to control air, rain and effects independently. The atlas plays `docs/badr/assets/ambience.m4a`.
- `docs/badr/assets/valley-fallback.mp4` is a silent 960 × 564 recording at 20 frames per second. Its label positions in `projections.js` refer to the 1280 × 752 master. Changes to the camera path or timing also require updating the recording and projected labels.

To rebuild the 3D bundle, use Node.js 20 or newer with npm.

```sh
npm ci
npm run build
npm test
```

## GitHub Pages

The static publishing folder is `docs/`. For a public project on [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), choose **Settings → Pages → Deploy from a branch**, then select **main** and **/docs**. The built files are committed, so Pages can serve them directly. A repository named `athar` uses the default project address `https://<owner>.github.io/athar/`.

## Historical scope

The notes distinguish Qur’anic references, hadith, reports in the sīrah and interpretation. The camera, landscape, colours, positions, gestures, sound and timing are illustrative. The figures represent anonymous participants. Light symbolises the account of angelic aid.

For example, [Sahih Muslim 1779](https://sunnah.com/muslim:1779) recounts the consultation and the water carrier. [Al-Anfal 8:42](https://quran.com/8/42) places the groups on opposite sides of the valley. [Ibn Hisham](https://www.islamweb.net/ar/library/content/58/733/ارتحال-قريش) preserves Ibn Ishaq’s account of the morning descent. The exact overnight sightlines remain uncertain.

## Credits

- The film and atlas mixes include sound effects from [Epidemic Sound](https://www.epidemicsound.com/). Audio licensing is handled separately.
- [Three.js](docs/badr/assets/three-LICENSE.txt) supplies the WebGL renderer.
- [Amiri](docs/badr/assets/amiri-OFL.txt), [DM Sans](docs/badr/assets/dmsans-OFL.txt) and [EB Garamond](docs/badr/assets/ebgaramond-OFL.txt) include their SIL Open Font Licenses.
- CC0 textures from Poly Haven include [Sand 01](https://polyhaven.com/a/sand_01), [Clay Plaster](https://polyhaven.com/a/clay_plaster) and [Wooden Planks](https://polyhaven.com/a/wooden_planks).
- The atlas uses an AI-generated terrain illustration. The 3D geometry and animations are created in code.
