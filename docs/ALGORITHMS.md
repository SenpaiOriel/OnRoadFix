# On Road Fix – Algorithms Reference

## 1. Location Matching (Core)

- **Haversine formula** (`lib/haversine.ts`): Geodesic distance between two GPS points in km.
- **K-Nearest Neighbors** (`lib/locationMatching.ts`): From the car owner’s location, find the K closest available mechanics by Haversine distance, then sort by distance.

## 2. Job Allocation / Dispatch

- **Weighted scoring** (`lib/jobAllocation.ts`):
  - `Score = (Distance × 40%) + (Rating × 30%) + (Response Time × 20%) + (Availability × 10%)`
  - Lower score = better candidate. Distance and response time normalized to 0–1 (lower = better); rating inverted so higher rating = lower score.

## 3. Pricing (Rule-based MVP)

- **Factors** (`lib/pricing.ts`): Base price by problem type + per‑km rate + night surcharge (1.2×) + emergency surcharge (1.3×). Optional demand multiplier for future dynamic pricing.

## 4. Rating & Trust

- **Weighted average** (`lib/ratingTrust.ts`): Recent ratings (e.g. last 90 days) weighted higher. Low-rating penalty factor for ranking/visibility.

## 5. Real-Time Navigation

- **MVP**: “Open in Maps” opens Google Maps (or system maps) with destination = job location. For full turn-by-turn, integrate Google Maps / Mapbox and use their routing (Dijkstra/A* on the provider side).

## 6. Future: Fraud Detection

- Pattern recognition and anomaly detection (e.g. ML) for fake bookings, fake locations, payment fraud – not in MVP.
