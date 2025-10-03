import numpy as np
from PIL import Image
import cv2

def preprocess_image(image, target_size=(224, 224)):
    """
    Preprocess image for model input.
    
    Args:
        image: PIL Image object
        target_size: tuple (width, height) for resizing
    
    Returns:
        numpy array ready for model inference
    """
    # Resize image
    image = image.resize(target_size, Image.Resampling.LANCZOS)
    
    # Convert to numpy array
    img_array = np.array(image, dtype=np.float32)
    
    # Normalize pixel values to [0, 1]
    img_array = img_array / 255.0
    
    # Add batch dimension
    img_array = np.expand_dims(img_array, axis=0)
    
    return img_array

def enhance_xray_contrast(image):
    """
    Enhance X-ray image contrast using CLAHE (Contrast Limited Adaptive Histogram Equalization).
    
    Args:
        image: PIL Image object
    
    Returns:
        Enhanced PIL Image object
    """
    # Convert to numpy array
    img_array = np.array(image)
    
    # Apply CLAHE if grayscale, otherwise convert to LAB and apply to L channel
    if len(img_array.shape) == 2:  # Grayscale
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8,8))
        enhanced = clahe.apply(img_array)
    else:  # RGB
        # Convert to LAB color space
        lab = cv2.cvtColor(img_array, cv2.COLOR_RGB2LAB)
        l, a, b = cv2.split(lab)
        
        # Apply CLAHE to L channel
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8,8))
        l = clahe.apply(l)
        
        # Merge channels back
        enhanced = cv2.merge([l, a, b])
        enhanced = cv2.cvtColor(enhanced, cv2.COLOR_LAB2RGB)
    
    return Image.fromarray(enhanced)

def validate_xray_image(image):
    """
    Basic validation to check if image looks like an X-ray.
    
    Args:
        image: PIL Image object
    
    Returns:
        bool: True if passes basic X-ray checks
    """
    # Convert to grayscale for analysis
    gray_image = image.convert('L')
    img_array = np.array(gray_image)
    
    # Check image properties
    height, width = img_array.shape
    
    # Basic size check (X-rays should be reasonably sized)
    if width < 100 or height < 100:
        return False
    
    # Check if image has good contrast (typical for X-rays)
    contrast = np.std(img_array)
    if contrast < 20:  # Very low contrast might not be an X-ray
        return False
    
    # Check for reasonable dynamic range
    min_val, max_val = np.min(img_array), np.max(img_array)
    if max_val - min_val < 50:
        return False
    
    return True
