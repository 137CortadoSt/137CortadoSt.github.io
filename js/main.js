window.addEventListener('load', () => {
    // Initialize canvas
    app.canvas.init();

    // Load images and place them
    app.images.loadAll(() => {
        app.images.place();

        // Set up selection click handler
        app.canvas.stage.on('mousedown tap', (e) => app.selection.handleClick(e));

        // Initialize drag handling
        app.drag.init();
        // After app.canvas.init() and app.keyboard.init()
        app.keyboard.init();

        let isPotentialDrag = false;
        let dragStartPos = null;

        app.canvas.stage.on('mousedown', (e) => {
            // Only start if clicking on empty stage
            if (e.target !== app.canvas.stage) return;

            const isShift = e.evt.shiftKey;

            if (isShift) {
                // Shift pressed → start potential selection marquee
                isPotentialDrag = true;
                const pos = app.canvas.stage.getPointerPosition();
                dragStartPos = { x: pos.x, y: pos.y };
                // Ensure stage is not draggable for selection
                app.canvas.stage.draggable(false);
            } else {
                // No Shift → start panning immediately
                app.canvas.stage.draggable(true);
                app.canvas.stage.container().style.cursor = 'grabbing';
                // Also allow spacebar as alternative pan modifier (space already sets cursor grab via keyboard.js)
            }
        });

        app.canvas.stage.on('mousemove', (e) => {
            // If stage is draggable, it's panning – nothing to do
            if (app.canvas.stage.draggable()) return;

            if (!isPotentialDrag) return;

            const pos = app.canvas.stage.getPointerPosition();
            const dx = Math.abs(pos.x - dragStartPos.x);
            const dy = Math.abs(pos.y - dragStartPos.y);
            if (dx > app.selection.SELECTION_THRESHOLD || dy > app.selection.SELECTION_THRESHOLD) {
                if (!app.selection.isSelecting) {
                    app.selection.startSelection(dragStartPos);
                } else {
                    app.selection.updateSelection(pos);
                }
            }
        });

        app.canvas.stage.on('mouseup', (e) => {
            // If we were panning
            if (app.canvas.stage.draggable()) {
                app.canvas.stage.draggable(false);
                app.canvas.stage.container().style.cursor = app.keyboard.isSpacePressed ? 'grab' : 'default';
                return;
            }

            // If we were selecting
            if (app.selection.isSelecting) {
                const pos = app.canvas.stage.getPointerPosition();
                const modifier = e.evt.shiftKey || e.evt.ctrlKey || e.evt.metaKey;
                app.selection.endSelection(pos, modifier);
            }
            isPotentialDrag = false;
            dragStartPos = null;
        });

        app.canvas.stage.on('mouseleave', (e) => {
            if (app.canvas.stage.draggable()) {
                app.canvas.stage.draggable(false);
                app.canvas.stage.container().style.cursor = app.keyboard.isSpacePressed ? 'grab' : 'default';
            }
            if (app.selection.isSelecting) {
                app.selection.isSelecting = false;
                app.selection.selectionRect.visible(false);
                app.canvas.layer.batchDraw();
            }
            isPotentialDrag = false;
            dragStartPos = null;
        });

        // Wheel zoom
        app.canvas.stage.on('wheel', (e) => {
            e.evt.preventDefault();
            const scaleBy = 1.1;
            const oldScale = app.canvas.stage.scaleX();
            const pointer = app.canvas.stage.getPointerPosition();
            if (!pointer) return;
            const mousePointTo = {
                x: (pointer.x - app.canvas.stage.x()) / oldScale,
                y: (pointer.y - app.canvas.stage.y()) / oldScale,
            };
            let direction = e.evt.deltaY > 0 ? -1 : 1;
            let newScale = direction > 0 ? oldScale * scaleBy : oldScale / scaleBy;
            newScale = Math.max(0.2, Math.min(5, newScale));
            app.canvas.stage.scale({ x: newScale, y: newScale });
            const newPos = {
                x: pointer.x - mousePointTo.x * newScale,
                y: pointer.y - mousePointTo.y * newScale,
            };
            app.canvas.stage.position(newPos);
            app.canvas.stage.batchDraw();
        });

        // Reset button (placeholder)
        document.getElementById('reset-btn').addEventListener('click', () => {
            console.log('Reset clicked – will be implemented later.');
        });
    });
});