---
title: "Astroterm: a planetarium for your terminal"
date: 2026-04-24
tags: [cli, tools, astronomy]
category: tech
description: "Astroterm renders real-time star maps, planets, constellations and moon phases right in your terminal. No telescope, no GUI, no internet connection required."
author: Enexo
---

## What is astroterm?

[astroterm](https://github.com/da-luce/astroterm) is a terminal-based planetarium written in C by Dalton Luce, a CS student at Cornell. It calculates the real-time positions of stars, planets, constellations, and the moon based on your location and renders them directly in your terminal using ASCII and Unicode characters.

It handles tens of millions of stars from the Yale Bright Star Catalogue, correctly projects them onto a 2D azimuthal map, and updates live as time passes. No internet connection, no GUI, no telescope required.

![Night sky above Singapore](https://raw.githubusercontent.com/da-luce/astroterm/main/assets/SG_2025-01-02.gif)

## Installation

astroterm is packaged for most major platforms:

```sh
# Arch Linux
pacman -S astroterm

# Fedora
sudo dnf install astroterm

# macOS
brew install astroterm

# Nix (try without installing)
nix-shell -I nixpkgs=channel:nixpkgs-unstable -p astroterm --command astroterm
```

Or grab a prebuilt binary directly:

```sh
# Linux x86_64
wget -O astroterm "https://github.com/da-luce/astroterm/releases/latest/download/astroterm-linux-x86_64"
chmod +x ./astroterm && ./astroterm
```

## Basic usage

Launch with no arguments and astroterm defaults to latitude/longitude 0,0 (the Gulf of Guinea). Pass `--city` for a named city, or `--latitude`/`--longitude` for exact coordinates:

```sh
astroterm --city Paris
astroterm --latitude 48.85 --longitude 2.35
```

The map updates in real time. Press `q` or `ESC` to quit.

## Flags worth knowing

| Flag | Short | What it does |
|---|---|---|
| `--color` | `-c` | Enable 256-colour terminal output |
| `--constellations` | `-C` | Draw constellation stick figures |
| `--unicode` | `-u` | Use Unicode glyphs instead of plain ASCII |
| `--grid` | `-g` | Overlay an azimuthal coordinate grid |
| `--metadata` | `-m` | Show location, time, and rendering stats |
| `--threshold` | `-t` | Star magnitude cutoff (default 5.0 — higher = more stars) |
| `--label-thresh` | `-l` | Label stars brighter than this magnitude |
| `--fps` | `-f` | Frames per second (default 24) |
| `--speed` | `-s` | Time animation multiplier (default 1.0) |
| `--datetime` | `-d` | View any point in time (UTC, `yyyy-mm-ddThh:mm:ss`) |

The best-looking invocation for most terminals:

```sh
astroterm --city Paris --color --constellations --unicode --grid --metadata
```

![Stars above Sydney](https://raw.githubusercontent.com/da-luce/astroterm/main/assets/SYD_2025-01-06.png)

## Time travel

The `--datetime` flag lets you jump to any moment in history or the future. Here's the sky over Kennedy Space Center at the moment Apollo 11 launched on July 16, 1969 at 9:32 AM UTC:

```sh
astroterm --city Orlando --datetime 1969-07-16T09:32:00 --color --constellations
```

Or the night sky on the date you were born. Or the sky above a city you've never visited. The astronomical calculations are accurate enough that you can cross-check against [Stellarium](https://stellarium-web.org) and they'll match.

## The spinning globe effect

The project's signature demo is the "spinning globe" — a high-speed animation that shows the full diurnal rotation of stars overhead. It looks best from a city near the equator where the apparent motion sweeps dramatically across the sky:

```sh
astroterm --city Singapore --color --constellations --speed 10000 --fps 64
```

`--speed 10000` makes time pass 10,000× faster than real life. You can watch an entire night's worth of star movement in a few seconds.

## Star magnitudes

In astronomy, magnitude works backwards: lower numbers are brighter. The Sun is magnitude −26.7, the full moon −12.6, and the faintest stars visible to the naked eye are around +6.5.

astroterm's `--threshold` flag controls which stars get rendered. The default of `5.0` shows everything a human eye can see from a dark sky. Reduce it to `2.0` for only the brightest, most recognisable stars — good for smaller terminals. Increase it to `6.5` to get the full naked-eye sky.

```sh
# Only the 20 or so brightest stars — great on small terminals
astroterm --city Tokyo --color --threshold 2.0 --label-thresh 2.0

# Full naked-eye sky
astroterm --city Tokyo --color --threshold 6.5
```

## Moon phases

Moon phases are rendered with precise calculations. You'll see the correct lunar phase for any date you specify. Combine with `--color` and the moon's position in the sky becomes immediately obvious.

## Why C?

Most terminal tools in this space are written in Python or Go. astroterm is written in C, which means the rendering loop is genuinely fast — it can sustain 64 fps at `--speed 10000` without breaking a sweat. The binary is small, there are no runtime dependencies to manage, and startup is instant.

The source is on [GitHub](https://github.com/da-luce/astroterm) under the MIT license. The astronomical calculations follow Jean Meeus's *Astronomical Algorithms*, widely considered the standard reference for this kind of work.

## Practical uses

- **Screensaver / ambient display** — pipe it into a tmux pane and leave it running
- **Education** — show a class the sky at a historical moment in real time
- **Planning an observation** — check what'll be visible tonight before you go outside
- **Just because it's cool** — a full planetarium in a terminal is deeply satisfying

```sh
# The minimal, beautiful version
astroterm --city "New York" -cCu
```