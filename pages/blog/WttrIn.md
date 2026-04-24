---
title: "wttr.in: curl the weather like a hacker"
date: 2026-04-24
tags: [cli, tools, api]
description: "wttr.in is a console-oriented weather service you can hit with curl, embed in scripts, or use as a live image in any webpage. Here's everything it can do."
author: Enexo
---

## What is wttr.in?

[wttr.in](https://wttr.in) is a weather service built for the terminal. Instead of opening a browser and clicking through a weather app, you just `curl` it. It handles tens of millions of requests daily, supports dozens of output formats, and is completely free to use.

The simplest possible usage:

```bash
curl wttr.in
```

That's it. It detects your location from your IP and renders a full 3-day forecast right in your terminal, complete with ASCII art icons and ANSI colours.

## The standard report

The default output shows a 3-day forecast with weather icons, temperature, wind speed, visibility and precipitation. You can query any city, landmark, or airport:

```bash
curl wttr.in/Paris
curl wttr.in/Tokyo
curl wttr.in/~Eiffel+Tower   # ~ prefix = landmark lookup
curl wttr.in/CDG              # IATA airport codes work too
```

wttr.in also serves this as a PNG image — handy for embedding in READMEs or blog posts like this one. Here's Paris right now:

![Paris weather report](https://wttr.in/Paris.png)

And Tokyo for comparison:

![Tokyo weather report](https://wttr.in/Tokyo.png)

## One-line output for status bars

If you use tmux, i3status, waybar, or any shell prompt that shows weather, wttr.in has compact single-line formats designed exactly for that.

```bash
# Format 1: just the weather symbol and temperature
curl "wttr.in/Paris?format=1"
# 🌦 +12°C

# Format 3: city name + symbol + temp (most popular for status bars)
curl "wttr.in/Paris?format=3"
# Paris: 🌦 +12°C

# Format 4: full one-liner with wind and humidity
curl "wttr.in/Paris?format=4"
# Paris: 🌦 🌡️+12°C 🌬️↙19km/h
```

You can also build a **custom format** using percent-encoded tokens:

```bash
curl "wttr.in/Paris?format=%l:+%c+%t+%h+%w"
# Paris: 🌦 +12°C 72% ↙19km/h
```

Useful tokens: `%c` condition icon, `%t` temperature, `%f` feels-like, `%h` humidity, `%w` wind, `%p` precipitation, `%P` pressure, `%l` location.

## PNG images for embedding

Any wttr.in URL can be rendered as a PNG by appending `.png`. This makes it trivially easy to embed live weather in a README, dashboard, or webpage.

```
https://wttr.in/London.png
https://wttr.in/~Kilimanjaro.png
```

You can chain options with `_` instead of `?` and `&` in PNG URLs:

```
# Transparent background, metric units
https://wttr.in/Berlin_transparency=200_m.png

# Just today, no query string noise
https://wttr.in/NewYork_1.png
```

Here's what a landmark query looks like — the Eiffel Tower:

![Eiffel Tower weather](https://wttr.in/~Eiffel+Tower.png)

## Moon phases

Completely unrelated to weather but very useful: wttr.in can also render the current moon phase.

```bash
curl wttr.in/Moon
```

![Moon phase](https://wttr.in/Moon.png)

You can query a specific date too:

```bash
curl "wttr.in/Moon@2026-12-25"
```

## Units and localization

By default, units follow your location — metric everywhere except the US. You can override this:

```bash
curl wttr.in/Paris?m   # metric (°C, km/h)
curl wttr.in/Paris?u   # USCS (°F, mph)
curl wttr.in/Paris?M   # metric but wind in m/s
```

wttr.in supports localization too — pass a `lang` parameter to get output in your language:

```bash
curl "wttr.in/Paris?lang=fr"
curl "wttr.in/Berlin?lang=de"
```

## JSON output for scripting

For scripts that need to actually process weather data, wttr.in returns structured JSON:

```bash
curl "wttr.in/Paris?format=j1"
```

The response includes current conditions, a 3-day hourly forecast, and location metadata — temperature, feels-like, humidity, UV index, wind speed and direction, visibility, and more. No API key required.

```json
{
  "current_condition": [{
    "temp_C": "12",
    "FeelsLikeC": "10",
    "humidity": "72",
    "windspeedKmph": "19",
    "weatherDesc": [{ "value": "Light rain shower" }]
  }]
}
```

## Putting it all together

Here's a few real-world uses:

**Shell prompt** — add to `.zshrc` or `.bashrc`:
```bash
WEATHER=$(curl -s "wttr.in/Paris?format=3")
# use $WEATHER in your PS1
```

**tmux status bar** — in `tmux.conf`:
```
set -g status-right "#(curl -s 'wttr.in?format=3')"
```

**README badge** — in any Markdown file:
```md
![Weather](https://wttr.in/Paris.png)
```

**Dashboard widget** — just an `<img>` tag pointing at the PNG URL. It updates automatically on page load.

wttr.in is one of those tools that solves exactly one problem, solves it really well, and asks nothing of you in return. The [source is on GitHub](https://github.com/chubin/wttr.in) under the Apache 2.0 license if you want to self-host it.