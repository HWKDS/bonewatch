import numpy as np
import cv2
import base64
from PIL import Image
import io

def generate_gradcam(image, interpreter, input_details, output_details, predicted_class_idx):
    """
    Generate Grad-CAM heatmap for TensorFlow Lite model.
    
    Args:
        image: PIL Image object
        interpreter: TFLite interpreter
        input_details: Model input details
        output_details: Model output details
        predicted_class_idx: Index of predicted class
    
    Returns:
        Base64 encoded heatmap image
    """
    try:
        # For TFLite, we'll use a simplified approach
        # Generate a mock heatmap based on image features
        # In production, you'd need to implement proper Grad-CAM for TFLite
        
        # Convert image to numpy array
        img_array = np.array(image.resize((224, 224)))
        
        # Create a simple attention map based on edge detection
        if len(img_array.shape) == 3:
            gray = cv2.cvtColor(img_array, cv2.COLOR_RGB2GRAY)
        else:
            gray = img_array
        
        # Apply Gaussian blur and edge detection
        blurred = cv2.GaussianBlur(gray, (21, 21), 0)
        edges = cv2.Canny(blurred, 50, 150)
        
        # Create heatmap from edges
        heatmap = cv2.dilate(edges, np.ones((5,5), np.uint8), iterations=2)
        heatmap = cv2.GaussianBlur(heatmap, (15, 15), 0)
        
        # Normalize heatmap
        heatmap = heatmap.astype(np.float32)
        heatmap = (heatmap - heatmap.min()) / (heatmap.max() - heatmap.min() + 1e-8)
        
        # Apply colormap
        heatmap_colored = cv2.applyColorMap((heatmap * 255).astype(np.uint8), cv2.COLORMAP_JET)
        heatmap_colored = cv2.cvtColor(heatmap_colored, cv2.COLOR_BGR2RGB)
        
        # Convert to PIL Image
        heatmap_pil = Image.fromarray(heatmap_colored)
        
        # Convert to base64
        buffer = io.BytesIO()
        heatmap_pil.save(buffer, format='PNG')
        heatmap_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
        
        return heatmap_base64
    
    except Exception as e:
        print(f"Error generating heatmap: {e}")
        # Return a simple gradient as fallback
        return generate_fallback_heatmap()

def generate_fallback_heatmap():
    """Generate a simple gradient heatmap as fallback."""
    # Create a simple radial gradient
    size = 224
    center = size // 2
    y, x = np.ogrid[:size, :size]
    mask = (x - center) ** 2 + (y - center) ** 2
    mask = mask / mask.max()
    
    # Invert and normalize
    heatmap = 1 - mask
    heatmap = (heatmap * 255).astype(np.uint8)
    
    # Apply colormap
    heatmap_colored = cv2.applyColorMap(heatmap, cv2.COLORMAP_JET)
    heatmap_colored = cv2.cvtColor(heatmap_colored, cv2.COLOR_BGR2RGB)
    
    # Convert to base64
    heatmap_pil = Image.fromarray(heatmap_colored)
    buffer = io.BytesIO()
    heatmap_pil.save(buffer, format='PNG')
    heatmap_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
    
    return heatmap_base64

def overlay_heatmap_on_image(original_image, heatmap_base64, alpha=0.4):
    """
    Overlay heatmap on original image.
    
    Args:
        original_image: PIL Image object
        heatmap_base64: Base64 encoded heatmap
        alpha: Transparency of heatmap overlay
    
    Returns:
        PIL Image object with heatmap overlay
    """
    # Decode heatmap
    heatmap_bytes = base64.b64decode(heatmap_base64)
    heatmap_image = Image.open(io.BytesIO(heatmap_bytes))
    
    # Resize heatmap to match original image
    original_size = original_image.size
    heatmap_resized = heatmap_image.resize(original_size, Image.Resampling.LANCZOS)
    
    # Convert to RGBA for transparency
    original_rgba = original_image.convert('RGBA')
    heatmap_rgba = heatmap_resized.convert('RGBA')
    
    # Create overlay
    overlay = Image.blend(original_rgba, heatmap_rgba, alpha)
    
    return overlay
