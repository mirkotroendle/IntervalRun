# ⚡ IntervalRun

Eine Intervall-Training App für Läufer — erstelle individuelle Intervall-Workouts mit GPS-Tracking, Sprachansagen und detaillierter Auswertung.

Gebaut mit **React Native** & **Expo**.

---

## ✨ Features

- **Individuelles Intervall-Training** — Erstelle dein Workout mit Sprint, Joggen, Gehen und Pausen
- **Aufwärmen & Auslaufen** — Separate Phasen die nicht zu den Runden zählen
- **GPS-Tracking** — Echtzeit-Geschwindigkeit (min/km) und Distanzmessung
- **Sprachansagen** — Akustische Ansage bei Intervallwechsel (Text-to-Speech)
- **Haptisches Feedback** — Vibration bei Phasen- und Intervallwechsel
- **Countdown-Anzeige** — Große Timer-Darstellung mit Fortschrittsbalken
- **Detaillierte Auswertung** — Soll/Ist-Vergleich, Ø Pace, Distanz pro Intervall
- **Trainingshistorie** — Alle Läufe werden gespeichert und im Fortschritt-Tab angezeigt
- **Presets** — Speichere und lade deine Lieblings-Trainings
- **Display bleibt an** — Kein versehentliches Sperren während des Trainings

---

## 📱 Screens

| Screen | Beschreibung |
|--------|-------------|
| **Setup** | Training konfigurieren — Intervalle, Runden, Aufwärmen/Auslaufen |
| **Run** | Aktiver Lauf mit Countdown, GPS-Speed und Pause/Abbruch |
| **Auswertung** | Zusammenfassung nach dem Lauf mit allen Statistiken |
| **Fortschritt** | Chronologische Liste aller bisherigen Läufe |

---

## 🛠️ Tech Stack

- [React Native](https://reactnative.dev/) 0.81
- [Expo](https://expo.dev/) SDK 54
- [React Navigation](https://reactnavigation.org/) (Bottom Tabs + Native Stack)
- [expo-location](https://docs.expo.dev/versions/latest/sdk/location/) — GPS-Tracking
- [expo-speech](https://docs.expo.dev/versions/latest/sdk/speech/) — Sprachansagen
- [expo-haptics](https://docs.expo.dev/versions/latest/sdk/haptics/) — Haptisches Feedback
- [expo-keep-awake](https://docs.expo.dev/versions/latest/sdk/keep-awake/) — Display wach halten
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/) — Lokale Datenspeicherung
- TypeScript

---

## 🚀 Installation

### Voraussetzungen

- [Node.js](https://nodejs.org/) (v18+)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)
- [Expo Go](https://expo.dev/go) App auf deinem Smartphone

### Setup

```bash
# Repository klonen
git clone https://github.com/DEIN-USERNAME/IntervalRun.git
cd IntervalRun

# Abhängigkeiten installieren
npm install

# Entwicklungsserver starten
npx expo start
```

Scanne den QR-Code mit der **Expo Go** App (Android) oder der Kamera (iOS).

---

## 📂 Projektstruktur

```
IntervalRun/
├── App.tsx                     # Root-Komponente mit Navigation
├── index.ts                    # Entry Point
├── app/
│   ├── screens/
│   │   ├── SetupScreen.tsx     # Training konfigurieren
│   │   ├── RunScreen.tsx       # Aktiver Lauf
│   │   ├── ResultsScreen.tsx   # Auswertung
│   │   └── ProgressScreen.tsx  # Trainingshistorie
│   ├── components/
│   │   ├── CountdownBar.tsx    # Animierter Fortschrittsbalken
│   │   ├── IntervalCard.tsx    # Intervall-Konfigurationskarte
│   │   └── StatRow.tsx         # Statistik-Zeile
│   ├── hooks/
│   │   ├── useGPS.ts           # GPS-Tracking Hook
│   │   └── useIntervalTimer.ts # Timer-Logik Hook
│   ├── utils/
│   │   ├── speedCalc.ts        # Geschwindigkeitsberechnung
│   │   └── storage.ts          # AsyncStorage Presets & History
│   └── constants/
│       └── colors.ts           # Farbpalette & Design-Tokens
├── assets/                     # App-Icons & Splash Screen
├── app.json                    # Expo Konfiguration
└── package.json
```

---

## 📄 Lizenz

Dieses Projekt ist privat. Alle Rechte vorbehalten.
