# V3 image credits and provenance

V3 uses photography and real video footage instead of 3D renders. Two kinds of
still image are on the site: licensed stock photography and AI-generated editorial
images. Source files are in `imagery-sources/images/`; the site serves optimised
WebP copies from `public/v3-static/images/` and 1200x630 JPEG link previews from
`public/v3-static/og/`.

## AI-generated editorial images

These were generated for this project with **FLUX.1-schnell**, an Apache-2.0
licensed model, through Black Forest Labs' public Hugging Face Space. No
watermark or third-party logo appears in the files. They are illustrative, not
photographs of actual Upsworth projects, and should be replaced with the
client's own project photography when it is available.

| File | Prompt summary |
| --- | --- |
| `service-project.webp` | Clean construction site in Dubai at golden hour, two engineers in hard hats seen from behind reviewing drawings on a tablet, tower crane and glass building behind, premium corporate photography, no text or logos. |
| `service-logistics.webp` | Row of modern white cargo trucks with navy and orange accents in a clean UAE logistics yard at dawn, containers behind, warm sunrise light, wide corporate photography, no text or logos. |

Both were generated at 1536x1024 and converted to WebP. Commercial use is
permitted by the model licence. Check the model card and the hosting space's
terms again before launch.

## Licensed photography

The remaining images are from [Unsplash](https://unsplash.com) and are used
under the [Unsplash License](https://unsplash.com/license): free for commercial
and non-commercial use, no permission or attribution required. Attribution is
recorded here for the project's own audit trail.

| Files | Unsplash source |
| --- | --- |
| `hero-skyline.webp`, `hero-skyline-mobile.webp`, `dubai-skyline.webp` | https://images.unsplash.com/photo-1512453979798-5ea266f8880c |
| `story-truck.webp`, `story-truck-mobile.webp` | https://images.unsplash.com/photo-1601584115197-04ecc0da31d7 |
| `service-real-estate.webp`, `story-building.webp`, `story-building-mobile.webp` | https://images.unsplash.com/photo-1486406146926-c627a92ad1ab |
| `service-sourcing.webp` | https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3 |
| `service-procurement.webp` | https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d |
| Link-preview sources: home, about, contact (`public/v3-static/og/*.jpg`) | photo-1512453979798, photo-1541888946425, photo-1486406146926 |

Stock files were cropped to 3:2 where needed, resized, and converted to WebP.
The originals are kept in `imagery-sources/images/` so the crops can be rebuilt
without downloading again. Unsplash photos are modified crops of the originals;
no people or brands are added or removed.

## Video footage

Scroll-played footage and phone loops in `public/v3-static/footage/`, converted with
`v3/scripts/footage.mjs`. Both clips are from [Pexels](https://www.pexels.com) under
the [Pexels License](https://www.pexels.com/license/): free for commercial use, no
attribution required. The clips themselves must not be resold or redistributed
unchanged, so keep the source files out of the public folder.

| Folder | Pexels source | Used | Changes |
| --- | --- | --- | --- |
| `footage/truck` | https://www.pexels.com/video/14554258/ (aerial view of a truck on a desert road) | 0 s to 9 s | Contrast 1.18, saturation 1.35 (the clip is shot flat) |
| `footage/ship` | https://www.pexels.com/video/12008923/ (container ship and tug from above) | 0 s to 21 s | Light noise reduction on the water |

To rebuild: `node v3/scripts/footage.mjs <clip> truck --start 0 --end 9 --look 1.18,1.35`
and `node v3/scripts/footage.mjs <clip> ship --start 0 --end 21 --frames 60 --quality 40 --denoise --loop-seconds 6 --loop-crf 33`.

## Replacing an image

Keep the file name and roughly the same shape, or update the path in
`content/services.ts` and the page. Update this file with the new source and
licence whenever an image changes.
