// Configuration
const IMAGE_COUNT = 10;
// Use fixed Picsum IDs (1–15) for reliable images
const IMAGE_URLS = Array.from({ length: IMAGE_COUNT }, (_, i) => 
    `https://picsum.photos/id/${i + 1}/400/400`
);

const DEFAULT_IMAGE_WIDTH = 200;        // px, initial width (height scales proportionally)
const MAX_OVERLAP = 50;                  // px, maximum allowed overlap in either axis
const PLACEMENT_ATTEMPTS = 500;           // tries per image
const MIN_SPREAD_FACTOR = 0.4;          // for 1 image
const MAX_SPREAD_FREAD = 1.0;           // for REFERENCE_MAX_IMAGES or more
const REFERENCE_MAX_IMAGES = 50;         // at this count, spreadFactor = 1.0
const MAX_VISIBLE_IMAGES = 20;           // maximum images that should be at least partially visible initially
const OUTER_RADIUS_MULTIPLIER = 3;       // factor to enlarge the placement area for hidden images

let stage, layer;
let imageNodes = [];                       // will hold Konva.Image objects after loading
let selectedImage = null; // track currently selected image
let transformer;

// Helper: check if a candidate position (x,y) for a new image (with given width/height)
// overlaps too much with already placed images.
function isOverlapAcceptable(newX, newY, newW, newH, placedNodes) {
    for (let node of placedNodes) {
        const oldX = node.x();
        const oldY = node.y();
        const oldW = node.width();
        const oldH = node.height();

        // Calculate overlap in x and y
        const overlapX = Math.max(0, Math.min(newX + newW, oldX + oldW) - Math.max(newX, oldX));
        const overlapY = Math.max(0, Math.min(newY + newH, oldY + oldH) - Math.max(newY, oldY));

        // If either overlap exceeds the limit, reject this position
        if (overlapX > MAX_OVERLAP || overlapY > MAX_OVERLAP) {
            return false;
        }
    }
    return true;
}

// Main placement function (called after all images are loaded)
// Helper: check if an image at (x,y) with size (w,h) is at least partially visible
function isPartiallyVisible(x, y, w, h, stageWidth, stageHeight) {
    const imageLeft = x;
    const imageRight = x + w;
    const imageTop = y;
    const imageBottom = y + h;
    const viewLeft = -stageWidth / 2;
    const viewRight = stageWidth / 2;
    const viewTop = -stageHeight / 2;
    const viewBottom = stageHeight / 2;

    const overlapX = Math.max(0, Math.min(imageRight, viewRight) - Math.max(imageLeft, viewLeft));
    const overlapY = Math.max(0, Math.min(imageBottom, viewBottom) - Math.max(imageTop, viewTop));
    return overlapX > 0 && overlapY > 0;
}

function placeImages() {
    const shuffled = [...imageNodes].sort(() => Math.random() - 0.5);
    const placed = [];

    const stageWidth = stage.width();
    const stageHeight = stage.height();

    // Compute spread factor based on total number of images
    const N = imageNodes.length;
    const spreadFactor = Math.min(
        MAX_SPREAD_FREAD,
        MIN_SPREAD_FACTOR + (N / REFERENCE_MAX_IMAGES) * (MAX_SPREAD_FREAD - MIN_SPREAD_FACTOR)
    );
    // Base radius (for visible images): 60% of the larger viewport dimension, scaled by spreadFactor
    const baseRadius = Math.max(stageWidth, stageHeight) * 0.6 * spreadFactor;
    // Outer radius (for hidden images) is larger
    const outerRadius = baseRadius * OUTER_RADIUS_MULTIPLIER;

    // Determine how many images to place with partial visibility
    const visibleCount = Math.min(N, MAX_VISIBLE_IMAGES);

    // Place visible images first (they must be at least partially visible)
    for (let i = 0; i < visibleCount; i++) {
        const node = shuffled[i];
        const w = node.width();
        const h = node.height();

        let placedSuccessfully = false;

        for (let attempt = 0; attempt < PLACEMENT_ATTEMPTS; attempt++) {
            const angle = Math.random() * 2 * Math.PI;
            const r = Math.sqrt(Math.random()) * baseRadius; // uniform area inside baseRadius
            const centerX = Math.cos(angle) * r;
            const centerY = Math.sin(angle) * r;
            const x = centerX - w / 2;
            const y = centerY - h / 2;

            // Must be at least partially visible
            if (!isPartiallyVisible(x, y, w, h, stageWidth, stageHeight)) {
                continue;
            }

            if (isOverlapAcceptable(x, y, w, h, placed)) {
                node.x(x);
                node.y(y);
                placed.push(node);
                placedSuccessfully = true;
                break;
            }
        }

        if (!placedSuccessfully) {
            // Fallback: find any partially visible position within baseRadius (ignore overlap)
            console.warn(`Visible image ${node.id()} could not satisfy overlap. Using fallback.`);
            for (let attempt = 0; attempt < 200; attempt++) {
                const angle = Math.random() * 2 * Math.PI;
                const r = Math.sqrt(Math.random()) * baseRadius;
                const centerX = Math.cos(angle) * r;
                const centerY = Math.sin(angle) * r;
                const x = centerX - w / 2;
                const y = centerY - h / 2;
                if (isPartiallyVisible(x, y, w, h, stageWidth, stageHeight)) {
                    node.x(x);
                    node.y(y);
                    placed.push(node);
                    placedSuccessfully = true;
                    break;
                }
            }
            if (!placedSuccessfully) {
                // Ultimate fallback: center the image (guaranteed partially visible)
                node.x(-w / 2);
                node.y(-h / 2);
                placed.push(node);
            }
        }
    }

    // Place remaining images (hidden) – they can be anywhere within the larger outerRadius
    for (let i = visibleCount; i < N; i++) {
        const node = shuffled[i];
        const w = node.width();
        const h = node.height();

        let placedSuccessfully = false;

        for (let attempt = 0; attempt < PLACEMENT_ATTEMPTS; attempt++) {
            const angle = Math.random() * 2 * Math.PI;
            const r = Math.sqrt(Math.random()) * outerRadius;
            const centerX = Math.cos(angle) * r;
            const centerY = Math.sin(angle) * r;
            const x = centerX - w / 2;
            const y = centerY - h / 2;

            // No visibility check – they can be off-screen
            if (isOverlapAcceptable(x, y, w, h, placed)) {
                node.x(x);
                node.y(y);
                placed.push(node);
                placedSuccessfully = true;
                break;
            }
        }

        if (!placedSuccessfully) {
            // Fallback: place anywhere inside outerRadius, ignoring overlap
            console.warn(`Hidden image ${node.id()} could not satisfy overlap. Using fallback.`);
            const angle = Math.random() * 2 * Math.PI;
            const r = Math.sqrt(Math.random()) * outerRadius;
            const centerX = Math.cos(angle) * r;
            const centerY = Math.sin(angle) * r;
            const x = centerX - w / 2;
            const y = centerY - h / 2;
            node.x(x);
            node.y(y);
            placed.push(node);
        }
    }

    layer.add(...imageNodes);
    layer.draw();

    
}



// Load all images, create Konva nodes, then place them
function loadImages() {
    let loadedCount = 0;

    IMAGE_URLS.forEach((url, index) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = url;

        img.onload = () => {
            const width = DEFAULT_IMAGE_WIDTH;
            const height = (img.height / img.width) * width;

            const konvaImage = new Konva.Image({
                x: 0,
                y: 0,
                image: img,
                width: width,
                height: height,
                draggable: true,
                id: `img-${index}`,
                name: 'image',
                // Add rounded border styles
                stroke: '#cccccc',        // light gray
                strokeWidth: 2,
                cornerRadius: 12,           // slightly rounded corners
            });

            imageNodes.push(konvaImage);
            loadedCount++;

            if (loadedCount === IMAGE_COUNT) {
                placeImages();
            }
        };

        img.onerror = () => {
            console.error(`Failed to load image: ${url}`);
            loadedCount++;
            if (loadedCount === IMAGE_COUNT) {
                placeImages();
            }
        };
    });
}

// Initialize stage, center view, and start loading
window.addEventListener('load', () => {
    const container = document.getElementById('container');
    const width = container.offsetWidth;
    const height = container.offsetHeight;

    stage = new Konva.Stage({
        container: 'container',
        width: width,
        height: height,
        draggable: false, // pan will be added later
    });

    layer = new Konva.Layer();
    stage.add(layer);

    // Center the world origin (0,0) at the center of the screen
    stage.x(width / 2);
    stage.y(height / 2);
    stage.scale({ x: 1, y: 1 });

    // Selection handling with multi-select (Step 2b)
    let selectedImages = []; // array of selected Konva.Image nodes

    transformer = new Konva.Transformer({
        resizeEnabled: false,
        rotateEnabled: false,
        keepRatio: true,
        draggable: true,
        enabledAnchors: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
        boundBoxFunc: (oldBox, newBox) => {
            if (newBox.width < 20 || newBox.height < 20) return oldBox;
            return newBox;
        }
    });
    layer.add(transformer);
    transformer.hide(); // start hidden

    function updateSelectionStyles() {
        imageNodes.forEach(node => {
            node.stroke('#cccccc');
            node.strokeWidth(2);
            node.draggable(true);
        });

        selectedImages.forEach(node => {
            node.stroke('#3b82f6');
            node.strokeWidth(4);
        });

        if (selectedImages.length > 1) {
            selectedImages.forEach(node => node.draggable(false));
        }

        if (selectedImages.length > 0) {
            transformer.nodes(selectedImages);
            transformer.show();
        } else {
            transformer.nodes([]);
            transformer.hide();
        }

        layer.draw();
    }


    stage.on('mousedown tap', (e) => {
        stage.on('contextmenu', (e) => {
            e.evt.preventDefault();
        });

        if (e.target === transformer || (e.target.getParent && e.target.getParent() === transformer)) {
        return;
    }

    e.evt.preventDefault();

    const domEvent = e.evt;
    const isCtrl = domEvent.ctrlKey || domEvent.metaKey;
    const isShift = domEvent.shiftKey;

    if (e.target === stage) {
        selectedImages = [];
        updateSelectionStyles();
        return;
    }

    if (e.target.className === 'Image') {
        const image = e.target;

        if (isCtrl) {
            const index = selectedImages.indexOf(image);
            if (index === -1) selectedImages.push(image);
            else selectedImages.splice(index, 1);
        } else if (isShift) {
            if (!selectedImages.includes(image)) selectedImages.push(image);
        } else {
            selectedImages = [image];
        }

        updateSelectionStyles();
    }
    });


    // Handle window resize – keep origin centered and adjust stage size
    window.addEventListener('resize', () => {
        const newWidth = container.offsetWidth;
        const newHeight = container.offsetHeight;
        stage.width(newWidth);
        stage.height(newHeight);
        stage.x(newWidth / 2);
        stage.y(newHeight / 2);
        stage.draw();
    });

    // Start loading images
    loadImages();

    // Reset button (non‑functional for now, but we'll wire it later)
    document.getElementById('reset-btn').addEventListener('click', () => {
        console.log('Reset clicked – will be implemented in a future step.');
    });
});