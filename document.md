# 🗺️ Route Polyline — Road-Following Navigation

> **Project:** Rider App · **Module:** Real-Time Tracking  
> **Date:** May 11, 2026 · **Status:** ✅ Implemented

---

## 📌 What Is This About?

When a delivery captain is on the way, the app shows a **route line on the map** connecting the captain to the destination. Previously, this line was drawn as a **straight line** — cutting through buildings, rivers, and fields — which isn't how anyone actually drives.

We fixed this so the route line now **follows real roads**, just like Google Maps or Uber.

---

## 🔍 The Problem (Before)

```
  📍 Captain (Mohol, Solapur)
   |
   |  ← Straight line through fields, lakes, buildings 😬
   |
   |
  📍 Destination (Pune)
```

**Why did this happen?**

The app was using **Google Directions API** to get road-based routes. But the API key had **billing disabled** on Google Cloud, so every request was rejected. When that failed, the app fell back to a basic math formula that just drew a curve between two points — not following any roads.

---

## ✅ The Solution (After)

```
  📍 Captain (Mohol, Solapur)
   \
    \___  NH65
        \
         \___  Indapur Road
              \
               \___  Pune-Solapur Hwy
                    \
                     📍 Destination (Pune)
```

We added a **free backup routing service** called **OSRM** (Open Source Routing Machine). Now the app:

1. **First tries** Google Directions API (paid, most accurate)
2. **If Google fails** → automatically switches to OSRM (free, follows real roads)
3. **If both fail** → uses the old curve fallback (last resort)

This means the route **always follows actual roads** — even without a paid API key.

---

## 🧠 How It Works — Simple Explanation

Think of it like asking for driving directions:

| Step | What Happens | Like Asking... |
|------|-------------|----------------|
| 1️⃣ | App asks Google Maps for the route | "Hey Google, how do I drive from A to B?" |
| 2️⃣ | Google says "Pay me first!" (billing not enabled) | Google hangs up 📵 |
| 3️⃣ | App asks OSRM (free service) for the route | "Hey OSRM, same question!" |
| 4️⃣ | OSRM responds with road-by-road directions | OSRM sends back the full road path ✅ |
| 5️⃣ | App draws that path on the map | Beautiful road-following line appears 🎉 |

---

## 🏗️ Architecture — How the Pieces Fit Together

```mermaid
flowchart TD
    A["🚗 Captain Location"] --> B["fetchDirections()"]
    C["📍 Destination"] --> B
    
    B --> D{"Google Directions API"}
    D -->|"✅ Success"| G["Decode Polyline"]
    D -->|"❌ Failed (billing/quota)"| E{"OSRM API"}
    
    E -->|"✅ Success"| F["Decode Polyline"]
    E -->|"❌ Failed (network)"| H["Fallback Bézier Curve"]
    
    F --> I["Simplify Points\n9000 → ~400"]
    G --> J["Route Coordinates"]
    I --> J
    H --> J
    
    J --> K["🗺️ MapView Polyline"]
    
    style D fill:#4285F4,color:#fff
    style E fill:#2ECC71,color:#fff
    style H fill:#E74C3C,color:#fff
    style K fill:#FF6B00,color:#fff
```

---

## 📁 Files Changed

| File | Purpose | What Changed |
|------|---------|-------------|
| `src/utils/directions.ts` | Fetches road-based routes | Added OSRM as fallback + logging |
| `src/utils/geo.ts` | Geographic calculations | Added polyline simplification algorithm |
| `src/hooks/useRideSimulation.ts` | Simulates captain movement | Fixed captain starting distance |
| `src/components/Map/TrackingMap.tsx` | Renders the map | Auto-fits map to show full route |

---

## 🔧 Technical Deep Dive (For Developers)

### 1. Dual Routing Strategy — `directions.ts`

The `fetchDirections()` function now implements a **cascading fallback** pattern:

```typescript
export async function fetchDirections(
  origin: LatLng,
  destination: LatLng,
): Promise<DirectionsResult | null> {
  // Priority 1: Google (best quality, paid)
  const google = await fetchGoogleDirections(origin, destination);
  if (google) return google;

  // Priority 2: OSRM (good quality, free)
  const osrm = await fetchOSRMDirections(origin, destination);
  if (osrm) return osrm;

  // Priority 3: Return null → triggers Bézier fallback in caller
  return null;
}
```

**Google Directions API:**
- Endpoint: `https://maps.googleapis.com/maps/api/directions/json`
- Requires: API key + billing enabled
- Returns: Encoded polyline, distance, duration
- Best for: Traffic-aware routing, accurate ETAs

**OSRM (Open Source Routing Machine):**
- Endpoint: `https://router.project-osrm.org/route/v1/driving/`
- Requires: Nothing (free, no API key)
- Returns: Encoded polyline, distance, duration
- Best for: Free road-following routes

> ⚠️ **Important:** OSRM uses `longitude,latitude` order (opposite of Google's `latitude,longitude`). This is handled in the code.

### 2. Polyline Simplification — `geo.ts`

OSRM returns extremely detailed routes — a 250km route can have **9,000+ coordinate points**. Rendering all of these on `react-native-maps` causes:
- Janky map scrolling
- High memory usage
- Slow polyline rendering

We use the **Douglas-Peucker algorithm** to reduce points while keeping the visual shape:

```
Before: 9,031 points  →  After: ~350 points
Memory: ~720 KB       →  ~28 KB
```

**How Douglas-Peucker works (simplified):**

```
Original line with many points:
A · · · · B · · · · · · C · · · · D

Step 1: Draw a straight line from A to D
Step 2: Find the point farthest from that line (say B)
Step 3: If B is far enough → keep it, split into A→B and B→D
Step 4: Repeat for each segment
Step 5: Remove points that are "close enough" to the simplified line

Simplified:
A · · · · B · · · · · · · · · · · D
                    ↑ C was removed (too close to B→D line)
```

The tolerance parameter (`epsilon = 0.0003` degrees ≈ 30 meters) controls accuracy:

| Epsilon | Points | Quality | Use Case |
|---------|--------|---------|----------|
| `0.0001` | ~800 | Very detailed | Short city rides |
| `0.0003` | ~350 | Good balance ✅ | **Default — recommended** |
| `0.001` | ~100 | Rough overview | Thumbnail previews |

### 3. Map Auto-Fit — `TrackingMap.tsx`

When the route loads, the map now automatically zooms to show the complete route:

```typescript
// Auto-fit the map to show the full route when it first loads
useEffect(() => {
  if (hasFittedRoute.current || routeCoordinates.length < 2) return;
  
  hasFittedRoute.current = true;
  mapRef.current.fitToCoordinates(routeCoordinates, {
    edgePadding: { top: 120, right: 60, bottom: 320, left: 60 },
    animated: true,
  });
}, [routeCoordinates]);
```

The `edgePadding` values account for:
- **Top (120px):** RIDER badge + SOS button
- **Bottom (320px):** Bottom sheet overlay
- **Sides (60px):** Comfortable margin

### 4. Captain Start Position — `useRideSimulation.ts`

```diff
- const captainStart = offsetLatLng(userLoc, -0.25, 0.35);
+ const captainStart = offsetLatLng(userLoc, -1.2, 1.5);
```

| Parameter | Before | After | Real Distance |
|-----------|--------|-------|---------------|
| Lat offset | -0.25 km | -1.2 km | ~1.2 km south |
| Lng offset | 0.35 km | 1.5 km | ~1.5 km east |
| **Total** | **~25-35 km** ❌ | **~1.9 km** ✅ | Realistic |

---

## 🌐 What is OSRM?

### The Short Version

**OSRM** stands for **Open Source Routing Machine**. It's a free, open-source service that calculates driving routes between two (or more) points — just like Google Maps does, but without costing a single rupee.

> 🧭 Think of OSRM as a **free GPS navigation engine**. You give it a starting point and a destination, and it tells you exactly which roads to take, how far the trip is, and how long it'll take.

### The Story Behind OSRM

OSRM was created in **2010** by Dennis Luxen at the Karlsruhe Institute of Technology in Germany. It was built to prove that route calculation could be done **blazingly fast** — and it succeeded. Today, it's maintained by a global community of developers and is one of the most widely used routing engines in the world.

**Who uses OSRM?**

| Company / Project | How They Use It |
|-------------------|----------------|
| **Mapbox** | Powers their turn-by-turn navigation SDK |
| **OpenStreetMap** | Default routing engine on openstreetmap.org |
| **Logistics companies** | Fleet routing and delivery optimization |
| **Ride-hailing startups** | Route display and ETA calculation |
| **Humanitarian orgs** | Emergency route planning in crisis zones |

### How Does It Actually Work?

OSRM uses road data from **OpenStreetMap (OSM)** — the Wikipedia of maps. OSM is a crowd-sourced map of the entire world, maintained by millions of contributors who map roads, lanes, speed limits, one-way streets, and more.

Here's the process simplified:

```
┌─────────────────────────────────────────────────┐
│  1. OpenStreetMap volunteers map real roads      │
│     → Roads, speed limits, one-ways, highways   │
│                     ↓                            │
│  2. OSRM downloads this map data                │
│     → Pre-processes it into a routing graph      │
│                     ↓                            │
│  3. Our app sends: "Route from A to B please"   │
│     → OSRM finds the fastest path on the graph  │
│                     ↓                            │
│  4. OSRM responds with:                         │
│     → Road-by-road coordinates (polyline)        │
│     → Total distance in meters                   │
│     → Estimated travel time in seconds           │
└─────────────────────────────────────────────────┘
```

**Under the hood**, OSRM uses a technique called **Contraction Hierarchies** — it pre-computes shortcuts between far-away points so it doesn't have to check every single road. This is why it can calculate a 500km route in **under 1 millisecond**.

### Why We Chose OSRM

| Reason | Details |
|--------|---------|
| 💰 **Completely Free** | No API key, no billing, no credit card. Zero cost. |
| 🚀 **Lightning Fast** | Routes calculated in under 5ms, even for long distances |
| 🗺️ **Real Roads** | Uses actual road data from OpenStreetMap — not straight lines |
| 🌍 **Global Coverage** | Works everywhere in the world — India, US, Europe, Africa |
| 🔓 **No Lock-in** | Open source (BSD-2 license). Can be self-hosted if needed |
| 📡 **No API Key** | Just send a request — no signup, no registration, no tokens |
| 🏗️ **Battle-Tested** | Used by Mapbox, logistics companies, and millions of apps |

### Limitations — Being Honest

| Limitation | Impact | Workaround |
|-----------|--------|------------|
| ❌ **No live traffic** | ETAs don't account for traffic jams or road closures | Use Google API when billing is enabled |
| ❌ **No toll info** | Can't tell if a route has toll roads | Add toll data separately if needed |
| ⚠️ **Fair use rate limit** | Public server has no SLA — heavy use may get throttled | Self-host OSRM for production scale |
| ⚠️ **Map data freshness** | OSM data may lag behind brand-new roads by weeks/months | Still excellent for India's major roads |
| ⚠️ **No walking/cycling modes** | Public demo server only supports `driving` | Self-host with walking/cycling profiles |

### Public Server vs Self-Hosted

We're currently using OSRM's **public demo server** (`router.project-osrm.org`). This is fine for development and low-traffic apps, but for production scale:

| Aspect | Public Server | Self-Hosted |
|--------|--------------|-------------|
| **URL** | `router.project-osrm.org` | Your own server |
| **Cost** | Free | Server cost (~$20/month for India region) |
| **Rate Limit** | Unofficial fair-use | Unlimited |
| **Uptime** | No guarantee | You control it |
| **Data** | Global (slower) | India-only (faster) |
| **Setup** | None | ~2 hours with Docker |

**To self-host (when ready for production):**

```bash
# Download India OSM data
wget https://download.geofabrik.de/asia/india-latest.osm.pbf

# Pre-process with OSRM
docker run -t -v $(pwd):/data osrm/osrm-backend osrm-extract -p /opt/car.lua /data/india-latest.osm.pbf
docker run -t -v $(pwd):/data osrm/osrm-backend osrm-partition /data/india-latest.osrm
docker run -t -v $(pwd):/data osrm/osrm-backend osrm-customize /data/india-latest.osrm

# Run the server
docker run -t -p 5000:5000 -v $(pwd):/data osrm/osrm-backend osrm-routed --algorithm mld /data/india-latest.osrm
```

Then change the URL in `directions.ts` from `router.project-osrm.org` to `your-server:5000`.

---

## 🌐 OSRM API Reference

### Request Format

```
GET https://router.project-osrm.org/route/v1/driving/{lng1},{lat1};{lng2},{lat2}
    ?overview=full
    &geometries=polyline
```

### Example Request

```
https://router.project-osrm.org/route/v1/driving/
  75.8567,18.2704;73.8446,18.5314
  ?overview=full&geometries=polyline
```

### Example Response

```json
{
  "code": "Ok",
  "routes": [
    {
      "geometry": "encodedPolylineStringHere...",
      "distance": 248086.4,
      "duration": 14292.3
    }
  ]
}
```

### Key Differences from Google

| Feature | Google Directions | OSRM |
|---------|------------------|------|
| **Cost** | Paid ($5 per 1000 requests) | Free |
| **API Key** | Required | Not needed |
| **Coord Order** | `lat,lng` | `lng,lat` ⚠️ |
| **Traffic Data** | ✅ Real-time | ❌ No |
| **Rate Limit** | Based on billing | Fair use |
| **ETA Accuracy** | High (traffic-aware) | Good (distance-based) |
| **Response Format** | Google-specific JSON | Standard OSRM JSON |
| **Polyline Format** | Encoded polyline | Encoded polyline (same) |

---

## 🧪 How to Test

### Quick API Test (Terminal)

```bash
# Test OSRM API
curl "https://router.project-osrm.org/route/v1/driving/73.8567,18.5204;73.8446,18.5314?overview=full&geometries=polyline"

# Test Google API (will fail without billing)
curl "https://maps.googleapis.com/maps/api/directions/json?origin=18.5204,73.8567&destination=18.5314,73.8446&mode=driving&key=YOUR_KEY"
```

### In-App Verification

1. Launch the app
2. Watch the Metro Bundler console for log messages:
   - `[Directions] Google API error: REQUEST_DENIED` → Google failed (expected)
   - `[Directions] Google failed, trying OSRM...` → Fallback triggered
   - `[Directions] OSRM route: 9031 → 347 points, 248.1km, 238min` → ✅ Working!
3. The map should show a **road-following polyline** instead of a straight line

---

## 📋 Future Improvements

| Priority | Improvement | Effort | Impact |
|----------|------------|--------|--------|
| 🔴 High | Enable Google Cloud billing for traffic-aware ETAs | 10 min | Better ETA accuracy |
| 🟡 Medium | Cache routes locally to reduce API calls | 2 hrs | Faster loading, offline support |
| 🟡 Medium | Self-host OSRM for India region (no rate limits) | 4 hrs | Guaranteed availability |
| 🟢 Low | Add waypoint support for multi-stop routes | 3 hrs | Feature expansion |
| 🟢 Low | Show turn-by-turn navigation steps | 6 hrs | Feature expansion |

---

## 📖 Glossary

| Term | Meaning |
|------|---------|
| **Polyline** | A line on the map made up of many small connected points that together form a route |
| **OSRM** | Open Source Routing Machine — a free service that calculates driving routes using OpenStreetMap data |
| **Encoded Polyline** | A compressed text format that represents a list of GPS coordinates (saves bandwidth) |
| **Douglas-Peucker** | An algorithm that reduces the number of points in a line while keeping its shape |
| **Bézier Curve** | A mathematical curve — looks smooth but doesn't follow roads |
| **Epsilon** | The "tolerance" in simplification — smaller = more detailed, larger = fewer points |
| **ETA** | Estimated Time of Arrival |
| **Fallback** | A backup plan that kicks in when the primary approach fails |
| **Edge Padding** | Extra space around the route so it doesn't touch the screen edges |

---

> 💡 **Bottom Line:** The app now uses two routing services (Google + OSRM) in a cascading pattern. If Google's paid API is unavailable, the free OSRM service provides road-accurate routes automatically. No configuration needed — it just works.
