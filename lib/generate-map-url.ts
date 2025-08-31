interface GPSPoint {
  latitude: number
  longitude: number
}

export function generateStaticMapUrl(gpsPoints: GPSPoint[]): string | null {
  if (!gpsPoints || gpsPoints.length === 0) {
    return null
  }

  const apiKey = process.env.GOOGLE_MAPS_API_KEY
  if (!apiKey) {
    console.warn("Google Maps API key not found")
    return null
  }

  const baseUrl = "https://maps.googleapis.com/maps/api/staticmap"

  // Create path parameter from GPS points
  const pathPoints = gpsPoints.map((point) => `${point.latitude},${point.longitude}`).join("|")

  // Calculate bounds for the map
  const lats = gpsPoints.map((p) => p.latitude)
  const lngs = gpsPoints.map((p) => p.longitude)
  const minLat = Math.min(...lats)
  const maxLat = Math.max(...lats)
  const minLng = Math.min(...lngs)
  const maxLng = Math.max(...lngs)

  // Add some padding to the bounds
  const latPadding = (maxLat - minLat) * 0.1 || 0.001
  const lngPadding = (maxLng - minLng) * 0.1 || 0.001

  const params = new URLSearchParams({
    size: "600x400",
    maptype: "roadmap",
    path: `color:0x0000ff|weight:3|${pathPoints}`,
    markers: `color:green|label:S|${gpsPoints[0].latitude},${gpsPoints[0].longitude}`,
    key: apiKey,
  })

  // Add end marker if there are multiple points
  if (gpsPoints.length > 1) {
    const lastPoint = gpsPoints[gpsPoints.length - 1]
    params.append("markers", `color:red|label:E|${lastPoint.latitude},${lastPoint.longitude}`)
  }

  return `${baseUrl}?${params.toString()}`
}
