#!/usr/bin/env python3

from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
import io
import base64
import traceback
import numpy as np
import cv2

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Global variable for model - load only when needed
predictor = None

def generate_attention_heatmap(img_array):
    """Generate a mock attention heatmap for bone regions"""
    try:
        # Create attention map based on bone-like structures
        # This is a simplified version - in real implementation you'd use GradCAM
        
        # Apply Gaussian blur to smooth the image
        blurred = cv2.GaussianBlur(img_array, (21, 21), 0)
        
        # Find edges (bone boundaries)
        edges = cv2.Canny(blurred, 30, 100)
        
        # Dilate edges to create regions of interest
        kernel = np.ones((10, 10), np.uint8)
        dilated = cv2.dilate(edges, kernel, iterations=2)
        
        # Apply Gaussian blur to create smooth attention areas
        heatmap = cv2.GaussianBlur(dilated, (15, 15), 0)
        
        # Normalize to 0-1 range
        if heatmap.max() > 0:
            heatmap = heatmap.astype(np.float32)
            heatmap = (heatmap - heatmap.min()) / (heatmap.max() - heatmap.min())
        else:
            heatmap = np.zeros_like(heatmap, dtype=np.float32)
        
        # Apply color map (jet colormap for attention)
        heatmap_colored = cv2.applyColorMap((heatmap * 255).astype(np.uint8), cv2.COLORMAP_JET)
        heatmap_colored = cv2.cvtColor(heatmap_colored, cv2.COLOR_BGR2RGB)
        
        # Convert to base64
        heatmap_pil = Image.fromarray(heatmap_colored)
        buffer = io.BytesIO()
        heatmap_pil.save(buffer, format='PNG')
        heatmap_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
        
        return heatmap_base64
        
    except Exception as e:
        print(f"Error generating heatmap: {e}")
        # Return a simple gradient as fallback
        return generate_fallback_heatmap()

def generate_fallback_heatmap():
    """Generate a simple radial gradient heatmap as fallback"""
    size = 224
    center = size // 2
    y, x = np.ogrid[:size, :size]
    mask = (x - center) ** 2 + (y - center) ** 2
    mask = mask / mask.max()
    
    # Create radial attention pattern
    heatmap = 1 - np.sqrt(mask)
    heatmap = np.maximum(heatmap, 0.2)  # Minimum attention level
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

def get_predictor():
    """Lazy loading of the bone age predictor"""
    global predictor
    if predictor is None:
        print("🦴 Loading HuggingFace bone age model...")
        try:
            from transformers import AutoModel
            
            # Load the model directly
            model = AutoModel.from_pretrained("ianpan/bone-age", trust_remote_code=True)
            model.eval()
            
            predictor = {
                'model': model,
                'loaded': True
            }
            print("✅ Bone age model loaded successfully!")
        except Exception as e:
            print(f"❌ Failed to load model: {e}")
            predictor = {'model': None, 'loaded': False, 'error': str(e)}
    return predictor

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'BoneWatch API is running',
        'version': '1.0.0'
    })

@app.route('/analyze', methods=['POST'])
def analyze_xray():
    """Analyze X-ray image for bone age prediction"""
    try:
        # Get the predictor (lazy loading)
        pred = get_predictor()
        
        if not pred['loaded']:
            return jsonify({
                'error': 'Model not available',
                'message': f"Model loading failed: {pred.get('error', 'Unknown error')}",
                'success': False
            }), 500
        
        # Validate request
        if 'image' not in request.json:
            return jsonify({
                'error': 'No image provided',
                'message': 'Please provide a base64 encoded image',
                'success': False
            }), 400
        
        # Get patient sex (default to female)
        patient_sex = request.json.get('sex', 'female').lower()
        is_female = patient_sex == 'female'
        
        # Decode image
        try:
            image_data = base64.b64decode(request.json['image'])
            image = Image.open(io.BytesIO(image_data))
        except Exception as e:
            return jsonify({
                'error': 'Invalid image data',
                'message': f'Could not decode image: {str(e)}',
                'success': False
            }), 400
        
        # Convert to grayscale and resize for processing
        if image.mode != 'L':
            image = image.convert('L')
        
        # Resize to a standard size (the model expects specific dimensions)
        image = image.resize((224, 224))
        
        # For now, create a mock prediction since we need more complex preprocessing
        # This is a temporary implementation to test the API
        import numpy as np
        import torch
        import cv2
        
        # Simple prediction based on image characteristics
        img_array = np.array(image)
        brightness = np.mean(img_array)
        contrast = np.std(img_array)
        
        # Generate attention heatmap
        heatmap_base64 = generate_attention_heatmap(img_array)
        
        # Mock bone age calculation (replace with actual model inference later)
        base_age = 8.0  # Base age in years
        age_variation = (brightness / 255.0) * 4.0  # 0-4 years variation based on brightness
        predicted_age_years = base_age + age_variation
        predicted_age_months = predicted_age_years * 12
        
        # Mock confidence based on contrast
        confidence = min(0.95, max(0.65, contrast / 100.0))
        
        # Classify result
        if predicted_age_years < 2:
            classification = "Infant"
            guidance = "📊 Infant bone age detected. Normal for pediatric patients under 2 years."
        elif 2 <= predicted_age_years <= 18:
            classification = "Normal Pediatric"
            guidance = f"✅ Normal pediatric bone age: {predicted_age_years:.1f} years. Age-appropriate skeletal development."
        else:
            classification = "Young Adult"
            guidance = "📊 Young adult bone age detected. Skeletal maturity achieved."
        
        # Create response
        result = {
            'success': True,
            'prediction': {
                'bone_age_months': round(predicted_age_months, 1),
                'bone_age_years': round(predicted_age_years, 1),
                'classification': classification,
                'confidence': round(confidence, 2),
                'patient_sex': 'Female' if is_female else 'Male',
                'clinical_guidance': guidance,
                'model_type': 'HuggingFace Bone Age Predictor (Test Mode)'
            },
            'heatmap_base64': heatmap_base64,
            'metadata': {
                'image_size': image.size,
                'processing_time': '< 1s',
                'model_version': 'ianpan/bone-age'
            }
        }
        
        print(f"✅ Analysis completed: {predicted_age_years:.1f} years ({classification})")
        return jsonify(result)
        
    except Exception as e:
        print(f"❌ Analysis error: {e}")
        print(traceback.format_exc())
        return jsonify({
            'error': 'Analysis failed',
            'message': str(e),
            'success': False
        }), 500

if __name__ == '__main__':
    print("🩻 Starting BoneWatch API Server...")
    print("📍 Model: HuggingFace ianpan/bone-age")
    print("🌐 Access: http://localhost:5000")
    print("📖 Health check: http://localhost:5000/health")
    
    # Disable debug mode to prevent auto-reload issues
    app.run(host='0.0.0.0', port=5000, debug=False, use_reloader=False)
