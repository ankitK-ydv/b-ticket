import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export interface LiveTripPin {
  tripId: number
  status: string
  departureTime: string
  latitude: number | null
  longitude: number | null
  speed: number | null
  isLiveTracking: boolean
  locationUpdatedAt: string | null
  bus: {
    id: number
    busNumber: string
    registrationNumber: string
  } | null
  route: {
    id: number
    name: string
    code: string
  } | null
  routeDirection: {
    id: number
    name: string
    code: string
  } | null
  conductor?: {
    id: number
    name: string
    phone: string
  } | null
}

interface LiveBusMapProps {
  trips: LiveTripPin[]
  selectedTripId?: number | null
  heightClass?: string
}

const busPinIcon = L.divIcon({
  className: 'bticket-bus-marker',
  html: `<div style="background:#2563eb;color:#fff;width:36px;height:36px;border-radius:9999px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(37,99,235,0.45);">🚌</div>`,
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  popupAnchor: [0, -18],
})

function formatLastSeen(iso: string | null) {
  if (!iso) return 'Waiting for GPS...'
  const diffSec = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000),
  )
  if (diffSec < 60) return `${diffSec}s ago`
  const diffMin = Math.floor(diffSec / 60)
  return `${diffMin}m ago`
}

export default function LiveBusMap({
  trips,
  selectedTripId = null,
  heightClass = 'h-96',
}: LiveBusMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<Map<number, L.Marker>>(new Map())
  const hasCenteredOnceRef = useRef(false)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    // Default center: Punjab, India
    const map = L.map(containerRef.current).setView([30.901, 75.8573], 11)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      markersRef.current.clear()
      hasCenteredOnceRef.current = false
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const validTrips = trips.filter(
      (t) =>
        typeof t.latitude === 'number' &&
        typeof t.longitude === 'number' &&
        Number.isFinite(t.latitude) &&
        Number.isFinite(t.longitude),
    )

    const activeIds = new Set(validTrips.map((t) => t.tripId))

    // Remove stale markers
    for (const [id, marker] of markersRef.current.entries()) {
      if (!activeIds.has(id)) {
        marker.remove()
        markersRef.current.delete(id)
      }
    }

    // Add or update markers smoothly
    validTrips.forEach((trip) => {
      const lat = trip.latitude as number
      const lng = trip.longitude as number
      const speedKmh =
        typeof trip.speed === 'number' ? Math.round(trip.speed * 3.6) : null

      const popupHtml = `
        <div style="min-width:190px;font-family:system-ui,sans-serif;">
          <div style="font-weight:700;font-size:14px;color:#0f172a;">
            ${trip.bus?.busNumber ?? 'Bus'} (${trip.bus?.registrationNumber ?? ''})
          </div>
          <div style="font-size:12px;color:#334155;margin-top:2px;">
            ${trip.route?.name ?? ''} — ${trip.routeDirection?.name ?? ''}
          </div>
          ${
            trip.conductor
              ? `<div style="font-size:12px;color:#475569;margin-top:4px;">Conductor: <b>${trip.conductor.name}</b> (${trip.conductor.phone})</div>`
              : ''
          }
          <div style="font-size:11px;color:#16a34a;margin-top:6px;font-weight:600;">
            ● Live (${formatLastSeen(trip.locationUpdatedAt)})${speedKmh !== null ? ` • ${speedKmh} km/h` : ''}
          </div>
        </div>
      `

      const existing = markersRef.current.get(trip.tripId)
      if (existing) {
        existing.setLatLng([lat, lng])
        existing.setPopupContent(popupHtml)
      } else {
        const marker = L.marker([lat, lng], { icon: busPinIcon })
          .addTo(map)
          .bindPopup(popupHtml)
        markersRef.current.set(trip.tripId, marker)
      }
    })

    // Focus selected trip or fit bounds on initial load
    if (selectedTripId) {
      const selected = validTrips.find((t) => t.tripId === selectedTripId)
      if (selected) {
        map.setView(
          [selected.latitude as number, selected.longitude as number],
          15,
        )
        markersRef.current.get(selected.tripId)?.openPopup()
      }
    } else if (!hasCenteredOnceRef.current && validTrips.length > 0) {
      const bounds = L.latLngBounds(
        validTrips.map((t) => [t.latitude as number, t.longitude as number]),
      )
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 })
      hasCenteredOnceRef.current = true
    }
  }, [trips, selectedTripId])

  return (
    <div
      ref={containerRef}
      className={`w-full rounded-2xl border border-slate-200 shadow-inner z-0 ${heightClass}`}
    />
  )
}