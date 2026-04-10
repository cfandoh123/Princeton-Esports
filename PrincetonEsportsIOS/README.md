# Princeton E-Sports — iOS (SwiftUI)

A native iOS reproduction of the Princeton E-Sports web MVP. Uses the same in-memory mock data as the web client so the two apps present the same users, games, leaderboards, tournaments, and conversations.

## What it includes

- **Landing / Enter Demo** — mirrors the web landing hero + stats
- **Dashboard tab** — greeting, stats bar, Online Now, VALORANT leaderboard preview, upcoming tournaments
- **Games tab** — category filter chips + grid of games → Game detail w/ per-game leaderboard
- **Find tab** — search players by name/netid, filter by game + platform
- **Chat tab** — conversation list + message thread with send
- **Me tab** — gamer profile with platforms, games & rankings, weekly availability heat map; edit-profile sheet
- **Dark theme** with Princeton orange (`#FF6B00`) accents

All data lives in `Mock/MockDB.swift` and `Mock/MockAPI.swift`, mirroring `client/src/mock/db.js` and `client/src/lib/api.js` from the web app. No backend, no network — everything is in-process with a 150 ms artificial delay so the UI feels like a real API.

## File layout

```
PrincetonEsportsIOS/
  PrincetonEsportsApp.swift        App entry + root switcher
  Theme/Theme.swift                Colors, Card, button styles
  Models/Models.swift              User, Game, Platform, Conversation, Message, ...
  Mock/MockDB.swift                Seeded in-memory database (parity with web mock)
  Mock/MockAPI.swift               Async façade mirroring web api.js endpoints
  Stores/
    AuthStore.swift                @MainActor ObservableObject auth state
    ChatStore.swift                Conversations + messages
    GameStore.swift                Games + category filter
    PresenceStore.swift            Online users
  Views/
    LandingView.swift
    MainTabView.swift              5-tab shell (Home, Games, Find, Chat, Me)
    DashboardView.swift
    GamesView.swift / GameDetailView.swift
    FindAGameView.swift
    ChatViews.swift                ChatListView + ChatThreadView
    GamerProfileView.swift
    EditProfileView.swift
    Components/
      Avatar.swift                 Avatar + StatusBadge
      StatsBar.swift
      WeeklyAvailability.swift     7x24 tappable heat map
```

## How to open in Xcode

This folder contains Swift sources only — no `.xcodeproj` (those files are binary/XML and shouldn't be hand-written). To run it:

1. Open **Xcode** → **File → New → Project…**
2. Choose **iOS → App**. Name it `PrincetonEsportsIOS`. Interface: **SwiftUI**. Language: **Swift**. Uncheck Core Data / tests.
3. Save it somewhere (e.g. `~/Desktop/Princeton E-Sports/PrincetonEsportsIOSApp/`) — Xcode will create a folder with its own `PrincetonEsportsIOS` target folder + `PrincetonEsportsIOSApp.swift`.
4. **Delete** the default `ContentView.swift` and `PrincetonEsportsIOSApp.swift` Xcode generated (our `PrincetonEsportsApp.swift` replaces them).
5. In Finder, drag the contents of this `PrincetonEsportsIOS/PrincetonEsportsIOS/` folder (the inner one, containing `PrincetonEsportsApp.swift`, `Theme/`, `Models/`, …) into Xcode's project navigator. In the dialog, check **Copy items if needed** and **Create groups**, and add them to the app target.
6. Set the deployment target to **iOS 17.0** or later (uses `onChange(of:)`'s two-argument closure and `Text(...).tint`).
7. Build & run on the iPhone 15 simulator.

That's it — the app boots straight into the landing screen. Tap **Enter Demo** to jump into the dashboard.

## Design parity with the web app

| Web                                    | iOS                                |
| -------------------------------------- | ---------------------------------- |
| `client/src/lib/api.js`                | `Mock/MockAPI.swift`               |
| `client/src/mock/db.js`                | `Mock/MockDB.swift`                |
| `stores/authStore.js` (zustand)        | `Stores/AuthStore.swift`           |
| `stores/chatStore.js`                  | `Stores/ChatStore.swift`           |
| `components/profile/WeeklyAvailability`| `Views/Components/WeeklyAvailability.swift` |
| `pages/Landing.jsx`                    | `Views/LandingView.swift`          |
| `pages/Dashboard.jsx`                  | `Views/DashboardView.swift`        |
| `pages/GamerProfile.jsx`               | `Views/GamerProfileView.swift`     |
| `pages/FindAGame.jsx`                  | `Views/FindAGameView.swift`        |
| `pages/Chat.jsx`                       | `Views/ChatViews.swift`            |
| `pages/Games.jsx` / `GameDetail.jsx`   | `Views/GamesView.swift` / `GameDetailView.swift` |

Seed data (users, games, leaderboards, tournaments, conversations, messages) matches the web mock exactly, so Calvin A., Avery B., and Jordan S. exist on both platforms with the same ranks and rosters.
