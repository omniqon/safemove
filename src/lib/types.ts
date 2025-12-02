export interface Facility {
    id: string;           // wfcltId
    name: string;         // faclNm
    lat: number;          // faclLat
    lng: number;          // faclLng
    address: string;      // lcMnad
    type: string;         // faclTyCd (종합병원, 대학교 등)
    status: '영업' | '폐업';
    amenities?: string[]; // evalInfo 파싱 결과
}

export interface RouteResult {
    totalDistance: number;  // meters
    totalTime: number;      // seconds
    polyline: [number, number][]; // [lat, lng][]
    directions: Direction[];
}

export interface Direction {
    description: string;
    distance: number;
    turnType: number;
    lat: number;
    lng: number;
    coordinates: [number, number];
    // TMap API 추가 필드
    name?: string;
    nearPoiName?: string;
    facilityType?: string;
    roadType?: number;
}

export interface Place {
    id: string;
    name: string;
    address: string;
    lat: number;
    lng: number;
    category: string;
}

export type UserType = 'wheelchair' | 'stroller' | 'elderly' | 'visual';
