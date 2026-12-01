# Globe Explorer

A 3D globe for exploring the world and dropping into Google Street View, with a daily "drop" location and a log of places you've been (with photos). Runs locally; nothing is hosted.

**Stack:** Spring Boot 3.3 (Java 21) + H2 file database · React 18 + Vite · MapLibre GL JS (globe projection, OpenFreeMap dark tiles).

## Run it (two terminals)

Backend (http://localhost:8080):

    cd backend
    mvn spring-boot:run

Frontend (http://localhost:5173):

    cd frontend
    cp .env.example .env.local   # then add your Google Maps key (see below)
    npm install
    npm run dev

## Street view (Google Maps Embed API)

1. In Google Cloud, create a project, enable billing, and enable **Maps Embed API** (it is free and unlimited).
2. Create an API key. Restrict it to the Maps Embed API and to the referrer `http://localhost:5173/*`.
3. Put it in `frontend/.env.local` as `VITE_GOOGLE_MAPS_KEY=...` and restart `npm run dev`.

Without a key everything works except street view, which shows a setup message.

## Where your data lives

Everything is stored outside the project so it survives updates: `~/globe-explorer-data/`

- `globe.mv.db` is the H2 database (places)
- `photos/` holds uploaded photos (UUID filenames)

H2 console: http://localhost:8080/h2-console (JDBC URL `jdbc:h2:file:~/globe-explorer-data/globe`, user `sa`, no password).

## API

- `GET/POST /api/places`, `PUT/DELETE /api/places/{id}`
- `GET/POST /api/places/{id}/photos` (max 10 per place), `GET /api/photos/{id}/file`, `DELETE /api/photos/{id}`
- `GET /api/drop/today` (deterministic per date: same spot all day)

## Code map

    backend/src/main/java/com/globe/explorer/
      Place*, Photo*        entity, repository, controller (PhotoService holds the upload rules)
      DailyDropController   curated spots, picked by date
    frontend/src/
      App.jsx               wires the pieces together
      hooks/                usePlaces (list), usePlaceEditor (the one new/edit form + save),
                            usePhotos (gallery data), usePersistedState (localStorage)
      components/           GlobeMap, TopBar, SearchBox, DropCard, PlaceForm, PhotoGallery,
                            PhotoViewer, PlacesList, StreetView, StreetLevelButton, Icons
      lib/                  api (backend calls), geo (search + reverse geocode), mapLayers
                            (pins/popup/focus mode drawn on the map), palette (map colors),
                            sortPlaces, resizeImage
      styles.css            tokens, then sections in page order; media queries at the bottom

## Ideas

1. Real random drops on land (Natural Earth polygons + JTS)
2. "Tell me about this place" via the Claude API
3. Countries-visited percentage, antipode finder
