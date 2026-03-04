// js/keyboard.js
window.app = window.app || {};
app.keyboard = {
    isSpacePressed: false,

    init() {
        window.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && !e.repeat) {
                this.isSpacePressed = true;
                e.preventDefault(); // prevent page scrolling
                if (app.canvas?.stage && !app.canvas.stage.isDragging()) {
                    app.canvas.stage.container().style.cursor = 'grab';
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'Space') {
                this.isSpacePressed = false;
                e.preventDefault();
                if (app.canvas?.stage) {
                    app.canvas.stage.container().style.cursor = 'default';
                }
            }
        });

        // If window loses focus, release space
        window.addEventListener('blur', () => {
            this.isSpacePressed = false;
            if (app.canvas?.stage) {
                app.canvas.stage.container().style.cursor = 'default';
            }
        });
    }
};