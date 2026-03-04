window.app = window.app || {};
app.storage = {
    saveLayout(images) {
        const data = images.map(node => ({
            id: node.id(),
            x: node.x(),
            y: node.y(),
            width: node.width(),
            height: node.height(),
        }));
        localStorage.setItem(app.config.STORAGE_KEY, JSON.stringify(data));
    },
    loadLayout() {
        const data = localStorage.getItem(app.config.STORAGE_KEY);
        return data ? JSON.parse(data) : null;
    },
    clearLayout() {
        localStorage.removeItem(app.config.STORAGE_KEY);
    }
};