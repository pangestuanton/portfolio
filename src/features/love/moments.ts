export interface Moment {
    id?: string;
    title: string;
    location: string;
    year: string;
    date?: string;
    description: string;
    image: string;
    alt?: string;
    driveUrl?: string;
    drivePreview?: string;
}

const REQUIRED_FIELDS = ['title', 'location', 'year', 'image', 'description'] as const;

function isMoment(value: unknown): value is Moment {
    if (!value || typeof value !== 'object') return false;
    const record = value as Record<string, unknown>;
    return REQUIRED_FIELDS.every(key => typeof record[key] === 'string');
}

/** Validates the moments.json payload with the same required-string rules as the original gallery. */
export function parseMoments(data: unknown): Moment[] {
    if (!Array.isArray(data) || !data.every(isMoment)) {
        throw new Error('Invalid gallery data');
    }
    return data;
}

export interface GalleryStats {
    timeline: string;
    count: string;
    location: string;
    counter: string;
}

export function computeStats(moments: Moment[]): GalleryStats {
    const years = moments
        .map(moment => Number.parseInt(moment.year, 10))
        .filter(year => !Number.isNaN(year));

    let timeline = '2026';
    if (years.length > 0) {
        const minYear = Math.min(...years);
        const maxYear = Math.max(...years);
        timeline = minYear === maxYear ? `${minYear}` : `${minYear} - ${maxYear}`;
    }

    const uniqueLocations = new Set(moments.map(moment => moment.location.trim()));
    const location = uniqueLocations.size === 1
        ? Array.from(uniqueLocations)[0]
        : `${uniqueLocations.size} Spots`;

    return {
        timeline,
        count: String(moments.length),
        location,
        counter: `${moments.length ? '01' : '00'} / ${String(moments.length).padStart(2, '0')}`,
    };
}
