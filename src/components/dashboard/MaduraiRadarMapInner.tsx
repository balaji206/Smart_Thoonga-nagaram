"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Popup, CircleMarker, Tooltip, Marker, GeoJSON } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

export default function MaduraiRadarMapInner({ reports = [] }: { reports: any[] }) {
    const [mounted, setMounted] = useState(false);
    const [wardBoundaries, setWardBoundaries] = useState<any>(null);

    useEffect(() => {
        fetch('/madurai-wards.geojson')
            .then(r => r.json())
            .then(data => setWardBoundaries(data))
            .catch(() => {});
    }, []);

    useEffect(() => {
        // Fix Leaflet's default icon missing issue in Next.js dynamically
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
            iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
            iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
            shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
        });
        setMounted(true);
    }, []);

    if (!mounted) return null;

    // Madurai central coordinates
    const maduraiCenter: [number, number] = [9.9252, 78.1198];

    // Known dirty spots requested by user based on recent reports
    const HOTSPOTS = [
        { id: 'hotspot-1', location: "Mattuthavani (Smart Fruit Market & Surroundings)", wasteTypeBadge: "Dumping / Road Margin", lat: 9.9391, lon: 78.1568, severity: 'high' },
        { id: 'hotspot-2', location: "Vaigai Riverbanks (Vilangudi, Arapalayam)", wasteTypeBadge: "Sewage / Plastic Dump", lat: 9.9400, lon: 78.1000, severity: 'high' },
        { id: 'hotspot-3', location: "Core City (Meenakshi Temple Surroundings)", wasteTypeBadge: "Overflowing Bins / Dust", lat: 9.9195, lon: 78.1193, severity: 'high' },
        { id: 'hotspot-4', location: "Major Highways (Rameswaram & Sivaganga Hwy)", wasteTypeBadge: "Illegal Dumping / Debris", lat: 9.9000, lon: 78.1650, severity: 'high' },
        { id: 'hotspot-5', location: "Anna Nagar (80-Feet Road)", wasteTypeBadge: "Garbage Accumulation", lat: 9.9213, lon: 78.1501, severity: 'medium' },
        { id: 'hotspot-6', location: "Kulamangalam Main Road", wasteTypeBadge: "Large Open Dumping", lat: 9.9472, lon: 78.1305, severity: 'high' },
        { id: 'hotspot-7', location: "Sellur", wasteTypeBadge: "Roadside Dust / Overflow", lat: 9.9324, lon: 78.1219, severity: 'medium' }
    ];

    // Approximate ward centre points for Madurai City Corporation wards
    const WARDS: { ward: number; name: string; lat: number; lon: number }[] = [
        { ward: 1,  name: "Meenakshi Kovil",      lat: 9.9195, lon: 78.1193 },
        { ward: 2,  name: "Teppakulam",            lat: 9.9210, lon: 78.1260 },
        { ward: 3,  name: "East Masi St",          lat: 9.9220, lon: 78.1170 },
        { ward: 4,  name: "West Masi St",          lat: 9.9215, lon: 78.1130 },
        { ward: 5,  name: "Thalavai Agraharam",    lat: 9.9180, lon: 78.1155 },
        { ward: 6,  name: "Vilakkuthoon",          lat: 9.9155, lon: 78.1180 },
        { ward: 7,  name: "Muthumariamman",        lat: 9.9140, lon: 78.1210 },
        { ward: 8,  name: "Goripalayam",           lat: 9.9130, lon: 78.1140 },
        { ward: 9,  name: "Vandiyur",              lat: 9.9105, lon: 78.1100 },
        { ward: 10, name: "Simmakkal",             lat: 9.9165, lon: 78.1090 },
        { ward: 11, name: "Kochadai",              lat: 9.9080, lon: 78.1060 },
        { ward: 12, name: "Thirunagar",            lat: 9.9055, lon: 78.1150 },
        { ward: 13, name: "MGR Nagar",             lat: 9.9030, lon: 78.1200 },
        { ward: 14, name: "Umatchi Kulam",         lat: 9.9000, lon: 78.1250 },
        { ward: 15, name: "Kalavasal",             lat: 9.9020, lon: 78.1080 },
        { ward: 16, name: "Avaniyapuram",          lat: 9.8890, lon: 78.1150 },
        { ward: 17, name: "Nagamalai Pudukottai", lat: 9.9460, lon: 78.1260 },
        { ward: 18, name: "Mattuthavani",          lat: 9.9391, lon: 78.1568 },
        { ward: 19, name: "KK Nagar",              lat: 9.9310, lon: 78.1530 },
        { ward: 20, name: "TVS Nagar",             lat: 9.9280, lon: 78.1470 },
        { ward: 21, name: "Anna Nagar",            lat: 9.9210, lon: 78.1490 },
        { ward: 22, name: "Iyer Bungalow",         lat: 9.9240, lon: 78.1420 },
        { ward: 23, name: "Palanganatham",         lat: 9.9175, lon: 78.1390 },
        { ward: 24, name: "Tallakulam",            lat: 9.9260, lon: 78.1360 },
        { ward: 25, name: "Arapalayam",            lat: 9.9324, lon: 78.1219 },
        { ward: 26, name: "Sellur",                lat: 9.9310, lon: 78.1180 },
        { ward: 27, name: "Vilangudi",             lat: 9.9400, lon: 78.1020 },
        { ward: 28, name: "Thathaneri",            lat: 9.9420, lon: 78.1080 },
        { ward: 29, name: "Aruldoss Nagar",        lat: 9.9440, lon: 78.1140 },
        { ward: 30, name: "Kulamangalam",          lat: 9.9475, lon: 78.1290 },
        { ward: 31, name: "Surveyor Colony",       lat: 9.9370, lon: 78.1330 },
        { ward: 32, name: "Chinthamani",           lat: 9.9345, lon: 78.1385 },
        { ward: 33, name: "Harveypatti",           lat: 9.9280, lon: 78.1280 },
        { ward: 34, name: "Thirupalai",            lat: 9.9220, lon: 78.1330 },
        { ward: 35, name: "Korandi",               lat: 9.9150, lon: 78.1300 },
        { ward: 36, name: "Kochadai North",        lat: 9.9090, lon: 78.1300 },
        { ward: 37, name: "Karimedu",              lat: 9.9050, lon: 78.1350 },
        { ward: 38, name: "Viraganur",             lat: 9.8980, lon: 78.1620 },
        { ward: 39, name: "Madurai S Rly St",      lat: 9.9230, lon: 78.1200 },
        { ward: 40, name: "Alwar Tirunagar",       lat: 9.9270, lon: 78.1240 },
    ];

    const wardIcon = (ward: number, name: string) => L.divIcon({
        className: '',
        html: `<div style="background:rgba(0,0,0,0.72);color:#FFD700;border:1px solid rgba(255,215,0,0.35);border-radius:5px;padding:2px 5px;font-size:9px;font-weight:700;white-space:nowrap;pointer-events:none;line-height:1.3;"><span style="opacity:0.65;font-size:8px;">W${ward}</span><br/><span style="color:#fff;font-size:8px;">${name}</span></div>`,
        iconAnchor: [0, 0]
    });

    return (
        <div className="w-full h-full z-0 relative isolate">
            <MapContainer
                center={maduraiCenter}
                zoom={13}
                style={{ width: "100%", height: "100%", zIndex: 0 }}
                className="z-0"
                zoomControl={false}
            >
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                />

                {/* Ward boundary polygons from GeoJSON */}
                {wardBoundaries && (
                    <GeoJSON
                        key="ward-boundaries"
                        data={wardBoundaries}
                        style={() => ({
                            color: '#FFD700',
                            weight: 1.5,
                            fillColor: '#00bcd4',
                            fillOpacity: 0.08,
                            dashArray: '4 4'
                        })}
                        onEachFeature={(feature, layer) => {
                            const { ward, name } = feature.properties;
                            layer.bindTooltip(
                                `<strong style="color:#FFD700">Ward ${ward}</strong><br/><span style="font-size:11px;color:#fff">${name}</span>`,
                                { permanent: false, direction: 'center', className: 'wardTooltip' }
                            );
                        }}
                    />
                )}

                {reports.map((report) => {
                    let lat = 9.9252 + (Math.random() - 0.5) * 0.1;
                    let lon = 78.1198 + (Math.random() - 0.5) * 0.1;

                    if (report.location && report.location.includes("Lat:")) {
                        try {
                            const latMatch = report.location.match(/Lat:\s*([0-9.]+)/);
                            const lonMatch = report.location.match(/Lon:\s*([0-9.]+)/);
                            if (latMatch && lonMatch) {
                                lat = parseFloat(latMatch[1]);
                                lon = parseFloat(lonMatch[1]);
                            }
                        } catch (e) {
                            console.error("Geoparsing fallback", e);
                        }
                    }

                    const isWet = report.isWetWaste;

                    return (
                        <div key={report.id}>
                            {/* Pulsing Hotspot Effect */}
                            <CircleMarker
                                center={[lat, lon]}
                                radius={isWet ? 30 : 20}
                                pathOptions={{
                                    color: isWet ? '#f97316' : '#FFD700',
                                    fillColor: isWet ? '#f97316' : '#FFD700',
                                    fillOpacity: 0.2,
                                    weight: 0
                                }}
                            />

                            {/* Exact Point Marker */}
                            <CircleMarker
                                center={[lat, lon]}
                                radius={4}
                                pathOptions={{
                                    color: isWet ? '#f97316' : '#FFD700',
                                    fillColor: isWet ? '#f97316' : '#FFD700',
                                    fillOpacity: 1,
                                    weight: 2
                                }}
                            >
                                <Popup className="bg-zinc-950 border border-primary/20 text-white rounded-xl overflow-hidden shadow-2xl p-0">
                                    <div className="bg-card w-48 p-3 flex flex-col gap-2">
                                        <p className="font-bold text-xs text-white uppercase tracking-tighter truncate">{report.location?.split("(")[0] || 'Unknown Ward'}</p>
                                        <div className="flex gap-2">
                                            <span className={`text-[8px] px-1.5 py-0.5 rounded font-black ${isWet ? 'bg-secondary text-white' : 'bg-primary text-black'}`}>
                                                {report.wasteTypeBadge || 'Pending'}
                                            </span>
                                        </div>
                                    </div>
                                </Popup>
                            </CircleMarker>
                        </div>
                    );
                })}

                {/* Render predefined severely dirty hotspots */}
                {HOTSPOTS.map((hotspot) => {
                    const color = hotspot.severity === 'high' ? '#dc2626' : '#ea580c';
                    return (
                        <div key={hotspot.id}>
                            {/* Pulsing Hotspot Effect */}
                            <CircleMarker
                                center={[hotspot.lat, hotspot.lon]}
                                radius={40}
                                pathOptions={{
                                    color: color,
                                    fillColor: color,
                                    fillOpacity: 0.3,
                                    weight: 0
                                }}
                            />

                            {/* Exact Point Marker */}
                            <CircleMarker
                                center={[hotspot.lat, hotspot.lon]}
                                radius={5}
                                pathOptions={{
                                    color: color,
                                    fillColor: color,
                                    fillOpacity: 1,
                                    weight: 2
                                }}
                            >
                                <Tooltip direction="top" offset={[0, -6]} opacity={1} permanent={false}
                                    className="leaflet-tooltip-hotspot"
                                >
                                    <div className="flex flex-col gap-1">
                                        <span className="font-bold text-xs text-red-400 uppercase tracking-tight">{hotspot.location}</span>
                                        <span className="text-[9px] px-1.5 py-0.5 rounded font-black bg-red-600 text-white text-center">{hotspot.wasteTypeBadge}</span>
                                    </div>
                                </Tooltip>
                            </CircleMarker>
                        </div>
                    );
                })}

                {/* Render ward labels */}
                {WARDS.map((ward) => (
                    <Marker
                        key={ward.ward}
                        position={[ward.lat, ward.lon]}
                        icon={wardIcon(ward.ward, ward.name)}
                    >
                        <Tooltip direction="top" offset={[0, -6]} opacity={1} permanent={false}
                            className="leaflet-tooltip-ward"
                        >
                            <div className="flex flex-col gap-1">
                                <span className="font-bold text-xs text-yellow-400 uppercase tracking-tight">Ward {ward.ward}: {ward.name}</span>
                            </div>
                        </Tooltip>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}
