# Latvia Weather

> LVĢMC forecasts, warnings, and a 72-hour map for places across Latvia — on the web, iPhone, Apple TV, and Android.

- URL: https://kristaps.me/projects/latvia-weather/
- Author: [Kristaps Grinbergs](https://kristaps.me/about/), Developer Relations Engineer Lead at Flare Network
- Link: https://latvia-weather.com/en
- Tags: web, ios, apple tv, android

Latvia Weather publishes official forecasts from the Latvian Environment, Geology and Meteorology Centre (LVĢMC) for more than 600 places. The same forecast is on [latvia-weather.com](https://latvia-weather.com/en), on [iPhone, iPad, Apple TV, and Apple Watch](https://apps.apple.com/us/app/latvia-weather/id6820900202?platform=appleTV), and on [Android](https://play.google.com/store/apps/details?id=com.fassko.latviaweather.lv).

Hourly conditions, a 10-day outlook, yellow, orange, and red warnings, and a map you can scrub 72 hours ahead. The site also serves a public HTTP API and an MCP server, so an agent can read the same data.

## Stack

- Next.js
- Leaflet
- LVĢMC open data
- MCP
- iOS
- Apple TV
- Android

## Architecture

### Forecasts and warnings

Forecasts and map temperatures come from videscentrs.lvgmc.lv. If that feed is down, the site falls back to the LVĢMC city forecast dataset on data.gov.lv, which covers about 24 hours and leaves out rain probability, snow amount, and cloud cover. Warnings come from the data.gov.lv hydrometeorological warnings dataset. The feed refreshes about every 15 minutes when LVĢMC publishes a new one.

### Map, climate, and roads

The map shows temperatures across Latvia and active warning polygons. Day and hour controls scrub the next 72 hours. A climate block compares the last complete month with 1991–2020 normals at the nearest station. Road weather stations and traffic cameras come from Latvijas Valsts ceļi through the National Access Point.

### iOS, Apple TV, and Android

The App Store app runs on iPhone, iPad, Apple TV, and Apple Watch. iPhone and iPad have Home Screen and Lock Screen widgets, and the Watch has complications. The Android app adds home screen widgets, a Quick Settings tile, the current temperature in the status bar, and Material You colours. The apps save favourite places, notify on warnings, and include an assistant for questions about the forecast. English, Latvian, and Russian. Forecasts come from LVĢMC through latvia-weather.com. The apps are independent of LVĢMC.

### API and MCP

Public routes return the hourly forecast, every location, historical climate, active alarms, and road weather. The MCP server at latvia-weather.com/api/mcp exposes list_locations, search_location, get_forecast, get_historical_climate, and get_weather_alarms.

## Links

- [App Store](https://apps.apple.com/us/app/latvia-weather/id6820900202)
- [Google Play](https://play.google.com/store/apps/details?id=com.fassko.latviaweather.lv)
- [latvia-weather.com](https://latvia-weather.com/en)
- [iOS and Apple TV on the App Store](https://apps.apple.com/us/app/latvia-weather/id6820900202?platform=appleTV)
- [Android on Google Play](https://play.google.com/store/apps/details?id=com.fassko.latviaweather.lv)
- [Source on GitHub](https://github.com/fassko/latvia-weather)
- [About the weather data](https://latvia-weather.com/en/about)
