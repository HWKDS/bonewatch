from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from PIL import Image
import io
import base64
import json
import cv2
import os
from utils.bone_age_model import BoneAgePredictor
from utils.preprocess import preprocess_image
from utils.gradcam import generate_gradcam

app = Flask(__name__)
CORS(app)

# Global variables for model
bone_age_predictor = BoneAgePredictor()

# Initialize model and labels
def initialize_model():
    global bone_age_predictor
    
    try:
        # Load the Hugging Face bone age model
        success = bone_age_predictor.load_models()
        if success:
            print("✅ Hugging Face bone age model loaded successfully")
            return True
        else:
            print("❌ Failed to load Hugging Face model")
            return False
        
    except Exception as e:
        print(f"❌ Error loading model: {e}")
        print("   Make sure to install: pip install torch transformers scikit-image")
        return False

# Initialize model on startup
model_loaded = initialize_model()

# Model configuration
CONFIDENCE_THRESHOLD = 0.7

@app.route('/analyze', methods=['POST'])
def analyze_xray():
    try:
        # Check if model is loaded
        if not model_loaded or not bone_age_predictor.model_loaded:
            return jsonify({
                'error': 'AI model not available. Please ensure the model dependencies are installed.',
                'suggestion': 'Install required packages: pip install torch transformers scikit-image'
            }), 503
        
        # Get the uploaded image
        if 'image' not in request.files:
            return jsonify({'error': 'No image uploaded'}), 400
        
        file = request.files['image']
        if file.filename == '':
            return jsonify({'error': 'No image selected'}), 400
        
        # Get patient sex (optional parameter, default to female)
        patient_sex = request.form.get('sex', 'female').lower()
        is_female = patient_sex in ['female', 'f', '1', 'true']
        
        # Read and preprocess the image
        image_bytes = file.read()
        image = Image.open(io.BytesIO(image_bytes))
        
        # Run bone age prediction
        prediction_result = bone_age_predictor.predict_bone_age(
            image, 
            female=is_female, 
            return_detailed=True
        )
        
        # Generate attention heatmap
        heatmap_base64 = bone_age_predictor.generate_attention_map(image, female=is_female)
        
        # Format result for the frontend
        result = {
            'model_type': 'bone_age',
            'bone_age_months': prediction_result['bone_age_months'],
            'bone_age_years': prediction_result['bone_age_years'],
            'label': prediction_result['triage_classification'],
            'confidence': prediction_result['confidence'],
            'guidance': prediction_result['clinical_guidance'],
            'patient_sex': prediction_result['patient_sex'],
            'heatmap_base64': heatmap_base64,
            'detailed_info': {
                'bone_age_months': prediction_result['bone_age_months'],
                'bone_age_years': prediction_result['bone_age_years'],
                'classification': prediction_result['triage_classification'],
                'model_used': 'HuggingFace ianpan/bone-age'
            }
        }
        
        # Add detailed predictions if available
        if 'detailed_predictions' in prediction_result:
            result['all_predictions'] = prediction_result['detailed_predictions']
        else:
            # Create simplified prediction breakdown
            result['all_predictions'] = {
                prediction_result['triage_classification']: prediction_result['confidence'],
                'Alternative_1': max(0.1, 1 - prediction_result['confidence'] - 0.1),
                'Alternative_2': 0.1
            }
        
        return jsonify(result)
    
    except Exception as e:
        print(f"Analysis error: {e}")
        return jsonify({'error': f'Analysis failed: {str(e)}'}), 500

def get_guidance_text(label, confidence):
    """Generate guidance text based on prediction."""
    guidance_map = {
        'Normal': "No urgent findings detected. Routine follow-up as needed.",
        'Fracture': "🚨 URGENT: Potential fracture detected. Immediate medical attention required.",
        'Suspicious lesion': "⚠️ ATTENTION: Suspicious findings detected. Consider MRI or specialist referral.",
        'Uncertain': "Uncertain findings detected. Please escalate to radiologist for further review.",
        'Very Young': "⚠️ ATTENTION: Extremely young bone age detected. Verify patient age and consider endocrine evaluation.",
        'Infant': "Normal infant bone age detected. Age-appropriate for pediatric patients under 2 years.",
        'Normal Pediatric': "Age-appropriate pediatric bone age. Normal skeletal development detected.",
        'Young Adult': "Young adult bone age detected. Skeletal maturity achieved.",
        'Mature Adult': "Mature adult bone age detected. Full skeletal maturity."
    }
    
    base_guidance = guidance_map.get(label, "Please consult with a radiologist for detailed interpretation.")
    
    if confidence < 0.8:
        base_guidance += f" (Confidence: {confidence:.1%} - Consider additional clinical correlation)"
    
    return base_guidance

@app.route('/health', methods=['GET'])
def health_check():
    model_status = "HuggingFace bone age model ready" if model_loaded else "Model not loaded - install dependencies"
    return jsonify({
        'status': 'healthy' if model_loaded else 'degraded',
        'message': 'BoneWatch API is running with HuggingFace bone age model',
        'model_loaded': model_loaded,
        'model_type': 'HuggingFace ianpan/bone-age',
        'model_status': model_status,
        'capabilities': ['bone_age_prediction', 'pediatric_analysis', 'attention_maps']
    })

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        'name': 'BoneWatch API',
        'version': '2.0.0',
        'description': 'AI-powered bone age prediction system using HuggingFace models',
        'model': 'ianpan/bone-age (ConvNeXTv2-based)',
        'capabilities': [
            'Bone age prediction in months/years',
            'Pediatric skeletal maturity assessment', 
            'Attention map visualization',
            'Clinical triage recommendations'
        ],
        'endpoints': {
            '/analyze': 'POST - Analyze X-ray image for bone age (optional: sex parameter)',
            '/health': 'GET - Health check and model status'
        },
        'usage': {
            'analyze': 'POST /analyze with image file and optional sex parameter (male/female)',
            'example': 'curl -X POST -F "image=@xray.jpg" -F "sex=female" http://localhost:5000/analyze'
        }
    })

if __name__ == '__main__':
    print("🦴 BoneWatch API Starting...")
    print("🧠 Using HuggingFace ianpan/bone-age model")
    print("📍 Running on http://localhost:5000")
    print("🏥 Ready to analyze bone age from X-ray images")
    if model_loaded:
        print("✅ Model loaded successfully - ready for predictions")
    else:
        print("❌ Model not loaded - install dependencies: pip install torch transformers scikit-image")
    app.run(debug=True, host='0.0.0.0', port=5000)
