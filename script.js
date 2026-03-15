const uploadInput = document.getElementById('upload');
const pixelSizeSlider = document.getElementById('pixel-size');
const pixelValueText = document.getElementById('pixel-value');
const textSizeSlider = document.getElementById('text-size');
const textSizeValue = document.getElementById('text-size-value');
const textInput = document.getElementById('text-input');
const saveBtn = document.getElementById('save-btn');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let img = new Image();

// --- Text State ---
let textState = {
    content: "",
    x: 0, 
    y: 0,
    dragging: false,
    fontSize: 40 // Default size
};

// --- Handle Image Upload ---
uploadInput.addEventListener('change', function(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
});

// Center text when a new image loads
img.onload = function() {
    textState.x = img.width / 2;
    textState.y = img.height / 2;
    drawCanvas();
};

// --- Handle Controls ---
pixelSizeSlider.addEventListener('input', function(event) {
    pixelValueText.textContent = event.target.value;
    if (img.src) drawCanvas();
});

// NEW: Handle Text Size Slider
textSizeSlider.addEventListener('input', function(event) {
    textState.fontSize = parseInt(event.target.value);
    textSizeValue.textContent = textState.fontSize;
    if (img.src) drawCanvas();
});

textInput.addEventListener('input', function(event) {
    textState.content = event.target.value;
    if (img.src) drawCanvas();
});

// --- Mouse Dragging Logic ---
function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;   
    const scaleY = canvas.height / rect.height; 
    return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
    };
}

canvas.addEventListener('mousedown', function(e) {
    if (!textState.content || !img.src) return; 
    
    const mousePos = getMousePos(e);
    
    // Calculate hit box based on CURRENT font size
    ctx.font = `bold ${textState.fontSize}px Arial`;
    const textWidth = ctx.measureText(textState.content).width;
    const textHeight = textState.fontSize; 

    const startX = textState.x - (textWidth / 2);
    const endX = textState.x + (textWidth / 2);
    const startY = textState.y - (textHeight / 2); 
    const endY = textState.y + (textHeight / 2);

    // If clicked inside the text
    if (mousePos.x >= startX && mousePos.x <= endX && mousePos.y >= startY && mousePos.y <= endY) {
        textState.dragging = true;
        canvas.style.cursor = 'move';
    }
});

window.addEventListener('mousemove', function(e) {
    if (textState.dragging) {
        const mousePos = getMousePos(e);
        textState.x = mousePos.x;
        textState.y = mousePos.y;
        drawCanvas(); 
    }
});

window.addEventListener('mouseup', function() {
    if (textState.dragging) {
        textState.dragging = false;
        canvas.style.cursor = 'default';
    }
});

// --- Master Drawing Function ---
function drawCanvas() {
    if (!img.src) return;

    canvas.width = img.width;
    canvas.height = img.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Pixelate the base Image
    const size = pixelSizeSlider.value;
    const scaleFactor = 1 / size;
    const scaledWidth = canvas.width * scaleFactor;
    const scaledHeight = canvas.height * scaleFactor;

    ctx.imageSmoothingEnabled = false; 

    ctx.drawImage(img, 0, 0, scaledWidth, scaledHeight);
    ctx.drawImage(canvas, 0, 0, scaledWidth, scaledHeight, 0, 0, canvas.width, canvas.height);

    // Draw the Text Overlay
    if (textState.content.trim() !== "") {
        ctx.fillStyle = "#ffffff"; 
        ctx.font = `bold ${textState.fontSize}px Arial`; // Use dynamic font size
        ctx.textAlign = "center"; 
        ctx.textBaseline = "middle";

        // Black outline
        ctx.strokeStyle = "#000000";
        // Scale outline width slightly based on font size so it doesn't look weird when huge
        ctx.lineWidth = Math.max(2, textState.fontSize / 10); 
        ctx.strokeText(textState.content, textState.x, textState.y);
        
        // White fill
        ctx.fillText(textState.content, textState.x, textState.y);
    }
}

// --- Save Function ---
saveBtn.addEventListener('click', function() {
    if (!img.src) {
        alert("Please upload an image first!");
        return;
    }

    const dataURL = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'edited-pixel-art.png';
    link.href = dataURL;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
});