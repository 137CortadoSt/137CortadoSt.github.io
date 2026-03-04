window.app = window.app || {};
app.selection = {
    selectedImages: [],

    updateStyles() {
        // Reset all images to default border
        app.images.nodes.forEach(node => {
            node.stroke('#cccccc');
            node.strokeWidth(2);
        });

        // Apply selected style
        this.selectedImages.forEach(node => {
            node.stroke('#3b82f6');
            node.strokeWidth(4);
        });

        // Update transformer
        const transformer = app.canvas.transformer;
        if (this.selectedImages.length > 0) {
            transformer.nodes(this.selectedImages);
            transformer.show();
        } else {
            transformer.nodes([]);
            transformer.hide();
        }

        app.canvas.draw();
    },

    handleClick(e) {
    // Ignore clicks while dragging or just after a drag finished
    if (app.drag && (app.drag.isDragging || app.drag.justFinishedDrag)) {
        // If just finished drag, we need to clear the flag after this click is ignored
        if (app.drag.justFinishedDrag) {
            // Clear immediately (the timeout will also clear it later, but this ensures it's cleared for the next click)
            app.drag.justFinishedDrag = false;
            if (app.drag.justFinishedDragTimeout) {
                clearTimeout(app.drag.justFinishedDragTimeout);
                app.drag.justFinishedDragTimeout = null;
            }
        }
        return;
    }

    e.evt.preventDefault();

    const domEvent = e.evt;
    const isCtrl = domEvent.ctrlKey || domEvent.metaKey;
    const isShift = domEvent.shiftKey;

    // Click on empty stage
    if (e.target === app.canvas.stage) {
        this.selectedImages = [];
        this.updateStyles();
        return;
    }

    // Click on an image
    if (e.target.className === 'Image') {
        const image = e.target;

        if (isCtrl) {
            const index = this.selectedImages.indexOf(image);
            if (index === -1) this.selectedImages.push(image);
            else this.selectedImages.splice(index, 1);
        } else if (isShift) {
            if (!this.selectedImages.includes(image)) this.selectedImages.push(image);
        } else {
            // No modifier: select only this image
            this.selectedImages = [image];
        }

        this.updateStyles();
    }
}
};