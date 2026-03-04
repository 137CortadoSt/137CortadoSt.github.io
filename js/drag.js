window.app = window.app || {};
app.drag = {
    isDragging: false,
    dragStartPositions: null,
    justFinishedDrag: false,
    justFinishedDragTimeout: null,

    init() {
        const layer = app.canvas.layer;

        layer.on('dragstart', (e) => {
            const target = e.target;
            if (target.className === 'Image' && 
                app.selection.selectedImages.length > 1 && 
                app.selection.selectedImages.includes(target)) {
                this.isDragging = true;
                this.dragStartPositions = new Map();
                app.selection.selectedImages.forEach(img => {
                    this.dragStartPositions.set(img.id(), { x: img.x(), y: img.y() });
                });
            }
            // Cancel any pending "justFinishedDrag" flag
            if (this.justFinishedDragTimeout) {
                clearTimeout(this.justFinishedDragTimeout);
                this.justFinishedDragTimeout = null;
            }
            this.justFinishedDrag = false;
        });

        layer.on('dragmove', (e) => {
            if (!this.dragStartPositions) return;

            const target = e.target;
            if (target.className === 'Image' && app.selection.selectedImages.includes(target)) {
                const start = this.dragStartPositions.get(target.id());
                if (start) {
                    const dx = target.x() - start.x;
                    const dy = target.y() - start.y;

                    app.selection.selectedImages.forEach(img => {
                        if (img !== target) {
                            const imgStart = this.dragStartPositions.get(img.id());
                            if (imgStart) {
                                img.x(imgStart.x + dx);
                                img.y(imgStart.y + dy);
                            }
                        }
                    });
                    app.canvas.layer.batchDraw();
                }
            }
        });

        layer.on('dragend', (e) => {
            this.isDragging = false;
            this.dragStartPositions = null;
            this.justFinishedDrag = true;
            // Clear after a short delay to ignore the following click
            if (this.justFinishedDragTimeout) clearTimeout(this.justFinishedDragTimeout);
            this.justFinishedDragTimeout = setTimeout(() => {
                this.justFinishedDrag = false;
                this.justFinishedDragTimeout = null;
            }, 150);
        });
    }
};