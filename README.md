# Accessible Gallery

Accessible Gallery allows you to create an image gallery automatically directly from the HTML.

## Demo

[Accessible Images Gallery](https://www.sitelint.com/lab/accessible-gallery/)

## Getting started

1. First download the package:

```bash
npm install @sitelintcode/accessible-gallery --save
```

2. Setup HTML structure:

```html
  <ul class="accessible-gallery" data-accessible-gallery
      data-accessible-gallery-config='{"closeButtonMessage":"Close gallery","galleryTitle":"Gallery of images in a modal dialog","loadingMessage":"The image is being loaded","nextImage":"Next","previousImage":"Previous"}'>

      <li class="accessible-gallery__item" data-accessible-gallery-item>
        <a href="#no_image" data-src="#no_image" data-accessible-gallery-link>
          <img loading="lazy" alt="Placeholder" data-accessible-gallery-item-caption="Caption to be displayed in gallery as figcaption" data-accessible-gallery-thumbnail="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAAXNSR0IArs4c6QAAAA1JREFUGFdjOHPmzH8ACDADZKt3GNsAAAAASUVORK5CYII=" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAAXNSR0IArs4c6QAAAA1JREFUGFdjOHPmzH8ACDADZKt3GNsAAAAASUVORK5CYII=">
        </a>
      </li>

      <li class="accessible-gallery__item" data-accessible-gallery-item>
        <a href="images/castelmezzano-1979546_1920.jpeg" data-src="images/castelmezzano-1979546_1920.jpeg" data-accessible-gallery-link>
          <img loading="lazy" alt="Castelmezzano by night" src="images/castelmezzano-1979546_1920_thumbnail.jpeg" data-accessible-gallery-thumbnail="images/castelmezzano-1979546_1920_thumbnail.jpeg">
        </a>
      </li>

      <li class="accessible-gallery__item" data-accessible-gallery-item>
        <a href="images/sunset-3325080_1920.jpeg" data-src="images/sunset-3325080_1920.jpeg" data-accessible-gallery-link>
          <img loading="lazy" alt="Sunset in mountains" src="images/sunset-3325080_1920_thumbnail.jpeg" data-accessible-gallery-thumbnail="images/sunset-3325080_1920_thumbnail.jpeg">
        </a>
      </li>

  </ul>
```

Add `loading="lazy"` directly to each source `<img>` in the page markup. Setting it from JavaScript after the browser has started loading the image cannot defer that initial request. Images created by the gallery are marked lazy before their source is assigned.

`data-src` is the large image displayed by the modal and inline galleries. It must be present on every `data-accessible-gallery-link` unless the image `src` is a `data:` URL; without it the gallery renders an empty large image. The link's `href` is not used as a `data-src` fallback.

3. Use:

```javascript
  import AccessibleGallery from '@sitelintcode/accessible-gallery';

  const accessibleGallery = new AccessibleGallery();

  accessibleGallery.init();
```

## Notes

### Features

1. The gallery supports [image preloading](https://developer.mozilla.org/en-US/docs/Web/HTML/Link_types/preload) for previous / next image using.
2. While loading the image the message is being displayed to give a feedback when loading image takes more than 1 second. The message appears with 1 second delay to avoid "blinking" when the image is loaded faster than 1 second.
3. The gallery should be fully responsive and adapt to all viewport sizes.
4. Gallery supports [base64 encoded images](https://developer.mozilla.org/en-US/docs/Web/HTTP/Basics_of_HTTP/Data_URLs). Example: `src="data:image/png;base64,..."`.
5. The left/right swipe gesture is supported. Very useful on mobile devices.
6. When a `figcaption` is rendered and `data-accessible-gallery-item-caption` is missing or empty, the image `alt` becomes the `figcaption` text and the rendered image gets `alt=""` to avoid duplicate screen-reader announcements. Inline captions are controlled by `inlineGalleryCaption`.

### Technical

1. `import { terser } from "rollup-plugin-terser";` was replaced with  `import { terser } from "rollup-plugin-minification";` because `rollup-plugin-terser` is not compatible with Rollup 3.x version. See: https://github.com/TrySound/rollup-plugin-terser/issues/119
2. At the moment the gallery code is being executed on `DOMContentLoaded` event automatically. Eventually, if event `DOMContentLoaded` was called after Accessible Gallery code was loaded then the gallery will run immediately.


## Options

### Localisation

Optionally you may want to set custom messages, e.g. for localisation purpose. An attribute `data-accessible-gallery-config` contains config for all strings.

```json
{
  "closeButtonMessage": "Close gallery",
  "figureHeight": "520px",
  "figureWidth": "690px",
  "fitCaptionToImageWidth": true,
  "galleryLabel": "Image gallery",
  "galleryTitle": "Gallery of images in a modal dialog",
  "galleryType": "modal",
  "imageCountLabel": "{current} of {total}",
  "loadingMessage": "The image is being loaded",
  "navigationLabel": "Go to previous or next image",
  "nextImage": "Next",
  "nextImageLabel": "Next image: {alt}",
  "previousImage": "Previous",
  "previousImageLabel": "Previous image: {alt}",
  "inlineGalleryCaption": false,
  "inlineGalleryThumbnailsLabel": "Thumbnails",
  "inlineGalleryScrollPreviousDisabledLabel": "No more thumbnails backward",
  "inlineGalleryScrollNextDisabledLabel": "No more thumbnails forward"
}
```
**Note**: above config is being stored as a valid JSON string under attribute `data-accessible-gallery-config`.

`galleryType` accepts `modal` (default) or `inline`. `inline` renders the gallery directly in the page.

`figureWidth` and `figureHeight` set the inline gallery figure size. Defaults are `690px` and `520px`. They can also be set with `data-accessible-gallery-figure-width` and `data-accessible-gallery-figure-height` on the gallery root. The large image is fitted inside the figure.

`previousImageLabel` and `nextImageLabel` set the accessible names for image navigation buttons. `{alt}` is replaced with the target image's `alt` value.

### Mini thumbnails (tiny image preview)

The `data-accessible-gallery-thumbnail` attribute allow you to specify a custom small thumbnail generated at the very bottom of the page. Keep the value empty when you want to pick the image `src`.

#### Examples

This `<img loading="lazy" alt="Castelmezzano by night" src="images/castelmezzano-1979546_1920_thumbnail.jpeg" data-accessible-gallery-thumbnail="images/castelmezzano-1979546_1920_bottom_thumbnail.jpeg">` will pick `images/castelmezzano-1979546_1920_bottom_thumbnail.jpeg` when rendering mini thumbnails at the very bottom of the page.

This `<img loading="lazy" alt="Castelmezzano by night" src="images/castelmezzano-1979546_1920_thumbnail.jpeg" data-accessible-gallery-thumbnail>` will pick `images/castelmezzano-1979546_1920_thumbnail.jpeg` when rendering mini thumbnails at the very bottom of the page.

### Can I use other languages than english?

Yes. See above "Options".

## Inline gallery mode

Inline mode renders the gallery directly in the page instead of opening the modal dialog immediately. The modal dialog is still available by activating the large image.

Enable it with `galleryType` in `data-accessible-gallery-config`:

```html
<ul class="accessible-gallery" data-accessible-gallery
  data-accessible-gallery-config='{"galleryType":"inline"}'>
  ...
</ul>
```

The legacy `data-accessible-gallery-inline` attribute and config value `"inline": true` are still supported. Constructor and `init()` options are not used; configure galleries in HTML attributes only.

`data-accessible-gallery-link` may be a `<button>` or an `<a>`. Activating it opens the modal without following the link's `href`.

### Inline gallery features

1. Large image fitted inside a configurable figure, with previous and next navigation and image count.
2. One-row scrollable thumbnails with scroll controls.
3. Thumbnail selection updates the large image and selected state.
4. All thumbnails are keyboard focusable; arrow keys, `Home`, and `End` also move between them. Selected thumbnails expose a screen-reader position label.
5. `inlineGalleryCaption` (config attribute) controls whether the inline `figcaption` is rendered. Disabled by default; set it to `true` in `data-accessible-gallery-config` to show captions.
6. `fitCaptionToImageWidth` (config attribute) makes the inline `figcaption` width match the rendered image width. Enabled by default; set it to `false` in `data-accessible-gallery-config` to opt out.

## Contributing

Contributions are welcome, and greatly appreciated! Contributing doesn't just mean submitting pull requests. There are many different ways for you to get involved, including answering questions on the issues, reporting or triaging bugs, and participating in the features evolution process.

## Acknowledgments

Images coming from [Pixabay](https://pixabay.com)

## License

MIT
