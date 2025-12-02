import { RouteResult, Direction } from '../types';

export async function getPedestrianRoute(
    start: { lat: number; lng: number; name?: string },
    end: { lat: number; lng: number; name?: string }
): Promise<RouteResult> {
    console.log(`[TMap API] Calculating route from ${start.name} to ${end.name}`);
    try {
        const response = await fetch(
            'https://apis.openapi.sk.com/tmap/routes/pedestrian?version=1',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    appKey: process.env.TMAP_APP_KEY!,
                },
                body: JSON.stringify({
                    startX: start.lng,
                    startY: start.lat,
                    endX: end.lng,
                    endY: end.lat,
                    startName: start.name || '출발지',
                    endName: end.name || '도착지',
                    reqCoordType: 'WGS84GEO',
                    resCoordType: 'WGS84GEO',
                    searchOption: '0',
                }),
            }
        );

        if (!response.ok) {
            console.error(`[TMap API] Error: ${response.status} ${response.statusText}`);
            const errorText = await response.text();
            console.error(`[TMap API] Error Body:`, errorText);
            throw new Error(`TMap API Error: ${response.status}`);
        }

        const data = await response.json();
        console.log(`[TMap API] Route calculated. Total Distance: ${data.features?.[0]?.properties?.totalDistance}m`);
        const features = data.features || [];

        const polyline: [number, number][] = [];
        const directions: Direction[] = [];
        let totalDistance = 0;
        let totalTime = 0;

        // 먼저 LineString에서 거리 정보를 추출하기 위한 맵
        const lineDistances = new Map<number, number>();
        let lineIndex = 0;
        
        // 1차 패스: LineString에서 거리 추출
        features.forEach((feature: any) => {
            const { geometry, properties } = feature;
            if (geometry.type === 'LineString') {
                if (properties.distance) {
                    lineDistances.set(lineIndex, properties.distance);
                }
                lineIndex++;
            }
        });

        // 2차 패스: 실제 데이터 추출
        let pointIndex = 0;
        features.forEach((feature: any, featureIdx: number) => {
            const { geometry, properties } = feature;

            // Point 타입: 경로 안내 지점 (방향 전환, 안내 등)
            if (geometry.type === 'Point' && properties.description) {
                const lat = geometry.coordinates[1];
                const lng = geometry.coordinates[0];
                
                // description에서 거리 추출 (예: "92m 이동" -> 92)
                let distance = properties.distance || 0;
                if (!distance) {
                    const distMatch = properties.description?.match(/(\d+)m/);
                    if (distMatch) {
                        distance = parseInt(distMatch[1], 10);
                    }
                }
                
                directions.push({
                    description: properties.description,
                    distance,
                    turnType: properties.turnType || 0,
                    lat,
                    lng,
                    coordinates: [lat, lng],
                    name: properties.name,
                    nearPoiName: properties.nearPoiName,
                    facilityType: properties.facilityType,
                    roadType: properties.roadType,
                });
                
                console.log(`[TMap] Step ${pointIndex + 1}: ${properties.description} (turnType: ${properties.turnType}, ${distance}m)`);
                pointIndex++;
            }

            // LineString 타입: 경로 라인
            if (geometry.type === 'LineString') {
                geometry.coordinates.forEach((coord: number[]) => {
                    polyline.push([coord[1], coord[0]]); // [lat, lng]
                });
            }

            if (properties.totalDistance) totalDistance = properties.totalDistance;
            if (properties.totalTime) totalTime = properties.totalTime;
        });
        
        console.log(`[TMap API] Total directions: ${directions.length}, Total distance: ${totalDistance}m`);

        return { totalDistance, totalTime, polyline, directions };
    } catch (error) {
        console.error('Error fetching route:', error);
        throw error;
    }
}
