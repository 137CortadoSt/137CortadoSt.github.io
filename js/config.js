window.app = window.app || {};
const IMAGE_COUNT = 100;
app.config = {
    IMAGE_COUNT: 100,
    IMAGE_URLS: Array.from({ length: 100 }, (_, i) => `https://picsum.photos/id/${i + 1}/400/400`),
    DEFAULT_IMAGE_WIDTH: 200,
    MAX_OVERLAP: 50,
    PLACEMENT_ATTEMPTS: 500,
    MIN_SPREAD_FACTOR: 0.4,
    MAX_SPREAD_FREAD: 1.0,
    REFERENCE_MAX_IMAGES: 50,
    MAX_VISIBLE_IMAGES: 20,
    OUTER_RADIUS_MULTIPLIER: 2,
    STORAGE_KEY: 'moodboard-layout'
};