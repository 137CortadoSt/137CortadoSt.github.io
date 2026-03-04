// List of image URLs (you can replace with your own)
const imageUrls = [
  'https://images.unsplash.com/photo-1500462918059-b1a0cb512f1d?w=400',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
  'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400',
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'
];

const board = document.getElementById('board');

// Create an item for each image
imageUrls.forEach((url, index) => {
  const item = document.createElement('div');
  item.className = 'item';
  item.id = `item-${index}`;
  // Set initial random position and size
  item.style.width = '200px';
  item.style.height = '200px';
  item.style.left = Math.random() * (window.innerWidth - 220) + 'px';
  item.style.top = Math.random() * (window.innerHeight - 220) + 'px';
  
  const img = document.createElement('img');
  img.src = url;
  img.alt = `Image ${index+1}`;
  item.appendChild(img);
  board.appendChild(item);
});

// Make items draggable and resizable with interact.js
interact('.item').draggable({
  inertia: true,
  modifiers: [
    interact.modifiers.restrictRect({
      restriction: 'parent',
      endOnly: true
    })
  ],
  autoScroll: true,
  listeners: {
    move: dragMoveListener
  }
});

function dragMoveListener(event) {
  const target = event.target;
  // keep the dragged position in the data-x/data-y attributes
  const x = (parseFloat(target.getAttribute('data-x')) || 0) + event.dx;
  const y = (parseFloat(target.getAttribute('data-y')) || 0) + event.dy;

  // translate the element
  target.style.transform = `translate(${x}px, ${y}px)`;

  // update the position attributes
  target.setAttribute('data-x', x);
  target.setAttribute('data-y', y);
}

// Enable resizing
interact('.item').resizable({
  edges: { left: true, right: true, bottom: true, top: true },
  listeners: {
    move(event) {
      const target = event.target;
      let x = (parseFloat(target.getAttribute('data-x')) || 0);
      let y = (parseFloat(target.getAttribute('data-y')) || 0);

      // update the element's style
      target.style.width = event.rect.width + 'px';
      target.style.height = event.rect.height + 'px';

      // translate when resizing from top or left edges
      x += event.deltaRect.left;
      y += event.deltaRect.top;

      target.style.transform = 'translate(' + x + 'px,' + y + 'px)';

      target.setAttribute('data-x', x);
      target.setAttribute('data-y', y);
    }
  },
  modifiers: [
    interact.modifiers.restrictSize({
      min: { width: 100, height: 100 }
    })
  ],
  inertia: false
});

// Save layout to localStorage
document.getElementById('saveBtn').addEventListener('click', saveLayout);
document.getElementById('loadBtn').addEventListener('click', loadLayout);

function saveLayout() {
  const items = document.querySelectorAll('.item');
  const layout = [];
  items.forEach(item => {
    const rect = item.getBoundingClientRect();
    const parentRect = board.getBoundingClientRect();
    layout.push({
      id: item.id,
      src: item.querySelector('img').src,
      left: rect.left - parentRect.left, // position relative to board
      top: rect.top - parentRect.top,
      width: rect.width,
      height: rect.height
    });
  });
  localStorage.setItem('moodboardLayout', JSON.stringify(layout));
  alert('Layout saved!');
}

function loadLayout() {
  const saved = localStorage.getItem('moodboardLayout');
  if (!saved) return;
  const layout = JSON.parse(saved);
  
  // Clear board and recreate items based on saved data
  board.innerHTML = '';
  layout.forEach((itemData, index) => {
    const item = document.createElement('div');
    item.className = 'item';
    item.id = itemData.id || `item-${index}`;
    item.style.left = itemData.left + 'px';
    item.style.top = itemData.top + 'px';
    item.style.width = itemData.width + 'px';
    item.style.height = itemData.height + 'px';
    
    const img = document.createElement('img');
    img.src = itemData.src;
    item.appendChild(img);
    board.appendChild(item);
  });

  // Reattach interact.js to new items
  interact('.item').draggable({
    // same options as above
    inertia: true,
    modifiers: [ interact.modifiers.restrictRect({ restriction: 'parent', endOnly: true }) ],
    autoScroll: true,
    listeners: { move: dragMoveListener }
  }).resizable({
    edges: { left: true, right: true, bottom: true, top: true },
    listeners: {
      move(event) {
        const target = event.target;
        let x = (parseFloat(target.getAttribute('data-x')) || 0);
        let y = (parseFloat(target.getAttribute('data-y')) || 0);

        target.style.width = event.rect.width + 'px';
        target.style.height = event.rect.height + 'px';

        x += event.deltaRect.left;
        y += event.deltaRect.top;

        target.style.transform = 'translate(' + x + 'px,' + y + 'px)';

        target.setAttribute('data-x', x);
        target.setAttribute('data-y', y);
      }
    },
    modifiers: [ interact.modifiers.restrictSize({ min: { width: 100, height: 100 } }) ],
    inertia: false
  });
}