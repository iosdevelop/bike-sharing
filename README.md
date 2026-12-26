# Bike Sharing

A small catalog of six bikes, with photos and a filter for features such as baskets and hand brakes. It's a static site built with [Astro](https://astro.build) and TypeScript.

Site: https://iosdevelop.github.io/bike-sharing/

## Run it locally

You need Node 24 or later.

```sh
npm install
npm run dev
```

Then open http://localhost:4321/bike-sharing/.

## Add or change a bike

1. Put a photo in `src/assets/bikes/`. Resize it to about 1500 pixels wide and remove its location data first.
2. Add an entry to `src/data/bikes.json`. The build fails if a field is missing or a feature isn't in the list.
3. To add a new kind of feature, add it to `FEATURES` in `src/content.config.ts`.

## Checks

```sh
npm run check         # types
npm run format:check  # formatting
npm run build
npx playwright install chromium   # first time only
npm test              # run after a build
```

The tests cover accessibility, broken links, the filters and the addresses used by the old site. They run on every pull request, and merging to `master` publishes the site to GitHub Pages.

## History

The first version, from 2019, was a Gatsby site that read its bikes from Drupal. It's kept under two tags: `legacy-gatsby-source` for the code and `legacy-gatsby-site` for the published pages.

## License

[MIT](LICENSE)
