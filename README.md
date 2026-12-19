# Mikro

**Smaller files. Same story.** A video compressor for iPhone and Mac by [Marsel Otska](https://github.com/MarselOtska).

[Swift package](https://github.com/MarselOtska/mikro-core) · [Design notes](#why-the-last-step-matters) · [Local demo](#run-the-showcase)

![Mikro desktop showcase with a stack of original lake scenes](Brand/Desktop.png)

How do you get a 90 MB movie under a 25 MB limit without guessing which quality slider to use?

Pick a movie and a limit. Mikro checks whether the original already fits. If it needs a smaller copy, the app encodes on the device, measures the finished MP4 and lets you compare the two before sharing. Your original stays in place. Photos may first download a selection from iCloud.

## Why the last step matters

A bitrate tells an encoder what to aim for. Only the finished file tells you whether the attachment fits. In two local runs on Apple Silicon, the same synthetic 20-second 1080p movie produced slightly different files.

| Input | Limit | Verified export | Attempts |
|---:|---:|---:|---:|
| 90,415,297 B | 25,000,000 B | 22,278,853 B | 1 |
| 90,415,297 B | 25,000,000 B | 22,278,882 B | 1 |

Both retained audio and duration. The original SHA-256 stayed unchanged. These are measurements from macOS, with no claim about speed, quality or results for other clips.

## The interface

![Phone-width SwiftUI renders in light and dark appearance](Brand/SwiftUI-Comparison.png)

The three stills are original procedural landscapes. A quiet stack of frames turns into a single movie when you make a selection. The type changes from expressive serif lettering to fixed-width digits as the task shifts from choosing footage to checking bytes. The amber checkmark has a second job beyond color. It marks the active limit for people who cannot distinguish the accent.

## Run the showcase

Clone this repository and open [Site/index.html](Site/index.html) in a browser. Keep the Brand and Site directories together. Play a scene, swipe through the three loops and vary the duration in the size guide. No build, account or external web service is required. The illustrated loops are separate from the benchmark.

The app is in development. These images are Mac SwiftUI renders at phone widths. iPhone playback, sharing and device profiling remain release gates. The Swift engine is open under MIT. This repository contains the showcase and original artwork only. No App Store build is available.

## Contributing

Open an issue with the browser, viewport, accessibility settings and steps to reproduce. Please keep personal media out of reports. For encoder changes use the [core contribution guide](https://github.com/MarselOtska/mikro-core/blob/main/CONTRIBUTING.md). Artwork and brand rights remain with their respective owners.
The read-only GitHub Actions definition is included in ci/ as a template. Move it into .github/workflows/ to enable hosted checks.
