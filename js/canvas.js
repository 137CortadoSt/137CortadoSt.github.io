window.app = window.app || {};
app.canvas = {
    stage: null,
    layer: null,
    transformer: null,

    init() {
        const container = document.getElementById('container');
        const width = container.offsetWidth;
        const height = container.offsetHeight;

        this.stage = new Konva.Stage({
            container: 'container',
            width: width,
            height: height,
            draggable: false,
        });

        this.layer = new Konva.Layer();
        this.stage.add(this.layer);

        // Center origin
        this.stage.x(width / 2);
        this.stage.y(height / 2);
        this.stage.scale({ x: 1, y: 1 });

        // Transformer
        this.transformer = new Konva.Transformer({
            resizeEnabled: false,
            rotateEnabled: false,
            keepRatio: true,
            draggable: false,
            enabledAnchors: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
            boundBoxFunc: (oldBox, newBox) => {
                if (newBox.width < 20 || newBox.height < 20) return oldBox;
                return newBox;
            }
        });
        this.layer.add(this.transformer);
        this.transformer.hide();

        // Handle window resize
        window.addEventListener('resize', () => {
            const newWidth = container.offsetWidth;
            const newHeight = container.offsetHeight;
            this.stage.width(newWidth);
            this.stage.height(newHeight);
            this.stage.x(newWidth / 2);
            this.stage.y(newHeight / 2);
            this.stage.draw();
        });
    },

    draw() {
        this.layer.draw();
    }
};