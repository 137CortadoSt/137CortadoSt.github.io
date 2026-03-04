window.app = window.app || {};
app.images = {
    nodes: [],

    loadAll(callback) {
        let loadedCount = 0;
        const total = app.config.IMAGE_URLS.length;

        app.config.IMAGE_URLS.forEach((url, index) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.src = url;

            img.onload = () => {
                const width = app.config.DEFAULT_IMAGE_WIDTH;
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
                    stroke: '#cccccc',
                    strokeWidth: 2,
                    cornerRadius: 8,
                });

                this.nodes.push(konvaImage);
                loadedCount++;

                if (loadedCount === total) {
                    callback();
                }
            };

            img.onerror = () => {
                console.error(`Failed to load image: ${url}`);
                loadedCount++;
                if (loadedCount === total) {
                    callback();
                }
            };
        });
    },

    isPartiallyVisible(x, y, w, h) {
        const stage = app.canvas.stage;
        const stageWidth = stage.width();
        const stageHeight = stage.height();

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
    },

    isOverlapAcceptable(newX, newY, newW, newH, placedNodes) {
        for (let node of placedNodes) {
            const oldX = node.x();
            const oldY = node.y();
            const oldW = node.width();
            const oldH = node.height();

            const overlapX = Math.max(0, Math.min(newX + newW, oldX + oldW) - Math.max(newX, oldX));
            const overlapY = Math.max(0, Math.min(newY + newH, oldY + oldH) - Math.max(newY, oldY));

            if (overlapX > app.config.MAX_OVERLAP || overlapY > app.config.MAX_OVERLAP) {
                return false;
            }
        }
        return true;
    },

    place() {
        const shuffled = [...this.nodes].sort(() => Math.random() - 0.5);
        const placed = [];

        const stage = app.canvas.stage;
        const stageWidth = stage.width();
        const stageHeight = stage.height();

        const N = this.nodes.length;
        const spreadFactor = Math.min(
            app.config.MAX_SPREAD_FREAD,
            app.config.MIN_SPREAD_FACTOR + (N / app.config.REFERENCE_MAX_IMAGES) * (app.config.MAX_SPREAD_FREAD - app.config.MIN_SPREAD_FACTOR)
        );
        const baseRadius = Math.max(stageWidth, stageHeight) * 0.6 * spreadFactor;
        const outerRadius = baseRadius * app.config.OUTER_RADIUS_MULTIPLIER;

        const visibleCount = Math.min(N, app.config.MAX_VISIBLE_IMAGES);

        // Place visible images
        for (let i = 0; i < visibleCount; i++) {
            const node = shuffled[i];
            const w = node.width();
            const h = node.height();

            let placedSuccessfully = false;

            for (let attempt = 0; attempt < app.config.PLACEMENT_ATTEMPTS; attempt++) {
                const angle = Math.random() * 2 * Math.PI;
                const r = Math.sqrt(Math.random()) * baseRadius;
                const centerX = Math.cos(angle) * r;
                const centerY = Math.sin(angle) * r;
                const x = centerX - w / 2;
                const y = centerY - h / 2;

                if (!this.isPartiallyVisible(x, y, w, h)) continue;

                if (this.isOverlapAcceptable(x, y, w, h, placed)) {
                    node.x(x);
                    node.y(y);
                    placed.push(node);
                    placedSuccessfully = true;
                    break;
                }
            }

            if (!placedSuccessfully) {
                // Fallback
                for (let attempt = 0; attempt < 200; attempt++) {
                    const angle = Math.random() * 2 * Math.PI;
                    const r = Math.sqrt(Math.random()) * baseRadius;
                    const centerX = Math.cos(angle) * r;
                    const centerY = Math.sin(angle) * r;
                    const x = centerX - w / 2;
                    const y = centerY - h / 2;
                    if (this.isPartiallyVisible(x, y, w, h)) {
                        node.x(x);
                        node.y(y);
                        placed.push(node);
                        placedSuccessfully = true;
                        break;
                    }
                }
                if (!placedSuccessfully) {
                    node.x(-w / 2);
                    node.y(-h / 2);
                    placed.push(node);
                }
            }
        }

        // Place hidden images
        for (let i = visibleCount; i < N; i++) {
            const node = shuffled[i];
            const w = node.width();
            const h = node.height();

            let placedSuccessfully = false;

            for (let attempt = 0; attempt < app.config.PLACEMENT_ATTEMPTS; attempt++) {
                const angle = Math.random() * 2 * Math.PI;
                const r = Math.sqrt(Math.random()) * outerRadius;
                const centerX = Math.cos(angle) * r;
                const centerY = Math.sin(angle) * r;
                const x = centerX - w / 2;
                const y = centerY - h / 2;

                if (this.isOverlapAcceptable(x, y, w, h, placed)) {
                    node.x(x);
                    node.y(y);
                    placed.push(node);
                    placedSuccessfully = true;
                    break;
                }
            }

            if (!placedSuccessfully) {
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

        // Add all images to the layer
        app.canvas.layer.add(...this.nodes);
        app.canvas.draw();
    }
};