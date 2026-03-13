export async function reverseGeocode(lat: number, lon: number): Promise<string> {
    try {
        const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);

        if (!res.ok) throw new Error('Network response was not ok');

        const data = await res.json();

        const coordsStr = `(Lat: ${lat.toFixed(6)}, Lon: ${lon.toFixed(6)})`;

        if (data) {
            const area = data.locality || data.principalSubdivision;
            const city = data.city || data.principalSubdivision;

            if (area && city && area !== city) return `${area}, ${city} ${coordsStr}`;
            if (area || city) return `${area || city} ${coordsStr}`;
        }

        return `Location Unknown ${coordsStr}`;
    } catch (error) {
        console.error("Reverse geocoding failed:", error);
        return `Lat: ${lat.toFixed(6)}, Lon: ${lon.toFixed(6)}`;
    }
}
