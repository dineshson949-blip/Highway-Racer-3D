# Highway Rush 3D — Multiplayer starter

A browser-based 3D highway racing starter with:
- Three.js 3D highway scene, player car, traffic and keyboard/touch controls
- Socket.IO real-time player presence and position sharing
- Responsive mobile layout
- Reserved ad placement (not a live ad)

## Run locally
1. Install Node.js 18 or newer.
2. In this folder run `npm install`
3. Run `npm start`
4. Open `http://localhost:3000`

## Deploy online (Render)
1. Upload this folder to a GitHub repository.
2. Create a new **Web Service** on Render and connect that repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. Render will provide the public website URL.

## Advertising
The banner is only a placeholder. To earn from ads, apply for Google AdSense, get site approval, then add the publisher/ad-unit code supplied by Google. Do not click your own ads. Ad approval and revenue are not guaranteed.

## Current prototype limitations
This is a multiplayer foundation: players can see other connected racers and their positions. It does not yet include authoritative race physics, collision validation, accounts, matchmaking rooms, persistent leaderboards, payments, or anti-cheat. A public production game should add those before launch.

## Garage and advertising notes
The start screen now includes three selectable fictional car classes: Street Sport, Supercar, and Track GT. These are original low-poly game models, not licensed BMW, Lamborghini, or Ferrari models/logos.
The ad banner is a placeholder only. Insert the exact AdSense code from your approved AdSense account after the website meets Google's current eligibility and policy requirements. Ads are not active by default.

## Visual upgrade (V3)
- Rebuilt the cars with shaped bodywork, glass cabin, alloy wheels, lights, mirrors, side skirts and aerodynamic details.
- Added a city boulevard environment with towers, windows, streetlights, palms, road shoulders and improved lighting/fog.
- Increased rendering quality while limiting pixel ratio for mobile performance.
Note: models are original procedural 3D game assets, not official licensed BMW, Ferrari or Lamborghini models. For photorealistic branded cars, licensed 3D assets must be sourced and their usage rights verified.
