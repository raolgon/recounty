export interface EventRecord {
    id: string;
    count: number;
    timestamp: string;
    name?: string;
}

export interface Event {
    id: string;
    name: string;
    records: EventRecord[];
}