# On Road Fix

React Native (Expo) app that matches car owners with the nearest available mechanic. Uses **Haversine** for distance, **KNN** for nearest mechanics, **weighted scoring** for job dispatch, and **rule-based pricing**.

## Algorithms

| Feature | Algorithm | Location |
|--------|-----------|----------|
| **Location matching** | K-Nearest Neighbors (KNN) + Haversine distance | `lib/locationMatching.ts`, `lib/haversine.ts` |
| **Job dispatch** | Weighted scoring (Distance 40%, Rating 30%, Response 20%, Availability 10%) | `lib/jobAllocation.ts` |
| **Pricing** | Rule-based (problem type, distance, night/emergency) | `lib/pricing.ts` |
| **Rating & trust** | Weighted average rating, low-rating penalty | `lib/ratingTrust.ts` |

MVP flow: request help → nearest mechanic gets request (first-come-first-serve) → track status in My Jobs → open in Maps for navigation.

## Get started

1. Install dependencies

   ```bash
   npm install
   npx expo install expo-location
   ```

2. Start the app

   ```bash
   npx expo start
   ```

   **If `npx` or `node` is not recognized** (e.g. in PowerShell):
   - Install [Node.js](https://nodejs.org) and ensure "Add to PATH" is checked. Restart the terminal (or Cursor) after installing.
   - Or run from the project folder:
     - **Double-click** `start.bat`, or
     - In PowerShell: `.\start.ps1` (or `npm run start:win` if `npm` works).

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
