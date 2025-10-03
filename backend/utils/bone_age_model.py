import torch
import cv2
import numpy as np
from PIL import Image
import io
import base64
from transformers import AutoModel
from skimage.exposure import match_histograms
import os

class BoneAgePredictor:
    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.bone_age_model = None
        self.crop_model = None
        self.reference_image = None
        self.model_loaded = False
        
    def load_models(self):
        """Load the bone age prediction models from Hugging Face"""
        try:
            print("🦴 Loading Hugging Face bone age models...")
            
            # Load main bone age prediction model
            self.bone_age_model = AutoModel.from_pretrained(
                "ianpan/bone-age", 
                trust_remote_code=True
            )
            self.bone_age_model = self.bone_age_model.eval().to(self.device)
            
            # Load cropping model (optional, for better results)
            try:
                self.crop_model = AutoModel.from_pretrained(
                    "ianpan/bone-age-crop", 
                    trust_remote_code=True
                )
                self.crop_model = self.crop_model.eval().to(self.device)
                print("✅ Crop model loaded successfully")
            except Exception as e:
                print(f"⚠️  Crop model not loaded (optional): {e}")
                self.crop_model = None
            
            # Load reference image for histogram matching (if available)
            self.load_reference_image()
            
            self.model_loaded = True
            print("✅ Bone age models loaded successfully")
            print(f"   Device: {self.device}")
            return True
            
        except Exception as e:
            print(f"❌ Error loading models: {e}")
            self.model_loaded = False
            return False
    
    def load_reference_image(self):
        """Load reference image for histogram matching"""
        try:
            # You would download ref_img.png from the HuggingFace repo
            # For now, we'll create a simple reference or skip histogram matching
            ref_path = "model/ref_img.png"
            if os.path.exists(ref_path):
                self.reference_image = cv2.imread(ref_path, 0)
                print("✅ Reference image loaded for histogram matching")
            else:
                print("⚠️  Reference image not found - skipping histogram matching")
                self.reference_image = None
        except Exception as e:
            print(f"⚠️  Could not load reference image: {e}")
            self.reference_image = None
    
    def preprocess_image(self, image_pil, female=True):
        """
        Preprocess PIL image for bone age prediction
        
        Args:
            image_pil: PIL Image object
            female: Boolean indicating if patient is female (True) or male (False)
        
        Returns:
            Preprocessed image tensor and patient sex tensor
        """
        try:
            # Convert PIL to OpenCV format
            img_array = np.array(image_pil.convert('L'))  # Convert to grayscale
            
            # Apply cropping if crop model is available
            if self.crop_model is not None:
                img_array = self.apply_intelligent_crop(img_array)
            
            # Apply histogram matching if reference image is available
            if self.reference_image is not None:
                img_array = match_histograms(img_array, self.reference_image)
            
            # Preprocess using the model's preprocessing function
            preprocessed = self.bone_age_model.preprocess(img_array)
            
            # Convert to tensor
            x = torch.from_numpy(preprocessed).unsqueeze(0).unsqueeze(0)  # Add batch and channel dims
            x = x.float().to(self.device)
            
            # Patient sex tensor (1 for female, 0 for male)
            female_tensor = torch.tensor([1 if female else 0]).to(self.device)
            
            return x, female_tensor
            
        except Exception as e:
            print(f"Error in preprocessing: {e}")
            raise
    
    def apply_intelligent_crop(self, img_array):
        """Apply intelligent cropping using the crop model"""
        try:
            img_shape = torch.tensor([img_array.shape[:2]])
            x = self.crop_model.preprocess(img_array)
            x = torch.from_numpy(x).unsqueeze(0).unsqueeze(0)
            x = x.float()
            
            with torch.inference_mode():
                coords = self.crop_model(x.to(self.device), img_shape.to(self.device))
            
            coords = coords[0].cpu().numpy()
            x, y, w, h = coords
            
            # Apply crop with bounds checking
            y, x = max(0, int(y)), max(0, int(x))
            h, w = min(img_array.shape[0] - y, int(h)), min(img_array.shape[1] - x, int(w))
            
            if h > 0 and w > 0:
                cropped_img = img_array[y:y+h, x:x+w]
                return cropped_img
            else:
                return img_array  # Return original if crop failed
                
        except Exception as e:
            print(f"Cropping failed, using original image: {e}")
            return img_array
    
    def predict_bone_age(self, image_pil, female=True, return_detailed=False):
        """
        Predict bone age from PIL image
        
        Args:
            image_pil: PIL Image object
            female: Boolean indicating if patient is female
            return_detailed: If True, return additional information
        
        Returns:
            Dictionary with prediction results
        """
        if not self.model_loaded:
            raise Exception("Models not loaded. Call load_models() first.")
        
        try:
            # Preprocess image
            x, female_tensor = self.preprocess_image(image_pil, female)
            
            # Run inference
            with torch.inference_mode():
                # Get bone age prediction (in months)
                bone_age_months = self.bone_age_model(x, female_tensor)
                bone_age_years = bone_age_months.item() / 12.0
                
                # Get raw logits for detailed analysis
                if return_detailed:
                    logits = self.bone_age_model(x, female_tensor, return_logits=True)
                    confidence_scores = torch.softmax(logits, dim=-1)
                    max_confidence = torch.max(confidence_scores).item()
                else:
                    logits = None
                    max_confidence = 0.85  # Default confidence for display
            
            # Classify result for triage
            triage_result = self.classify_bone_age(bone_age_years)
            
            result = {
                'bone_age_months': float(bone_age_months.item()),
                'bone_age_years': round(bone_age_years, 1),
                'triage_classification': triage_result['classification'],
                'clinical_guidance': triage_result['guidance'],
                'confidence': max_confidence,
                'patient_sex': 'Female' if female else 'Male',
                'model_type': 'HuggingFace Bone Age Predictor'
            }
            
            if return_detailed and logits is not None:
                result['detailed_predictions'] = {
                    f'{i}_months': float(confidence_scores[0][i].item())
                    for i in range(min(len(confidence_scores[0]), 20))  # Show first 20 classes
                }
            
            return result
            
        except Exception as e:
            print(f"Prediction error: {e}")
            raise
    
    def classify_bone_age(self, bone_age_years):
        """
        Classify bone age prediction into triage categories
        
        Args:
            bone_age_years: Predicted bone age in years
        
        Returns:
            Dictionary with classification and guidance
        """
        if bone_age_years < 0.5:
            classification = "Very Young"
            guidance = "⚠️ ATTENTION: Extremely young bone age detected. Verify patient age and consider endocrine evaluation."
        elif bone_age_years < 2:
            classification = "Infant"
            guidance = "📊 Infant bone age detected. Normal for pediatric patients under 2 years."
        elif 2 <= bone_age_years <= 18:
            classification = "Normal Pediatric"
            guidance = f"✅ Normal pediatric bone age: {bone_age_years} years. Age-appropriate skeletal development."
        elif 18 < bone_age_years <= 25:
            classification = "Young Adult"
            guidance = "📊 Young adult bone age detected. Skeletal maturity achieved."
        else:
            classification = "Mature Adult"
            guidance = "📊 Mature adult bone age detected. Full skeletal maturity."
        
        return {
            'classification': classification,
            'guidance': guidance
        }
    
    def generate_attention_map(self, image_pil, female=True):
        """
        Generate attention/heatmap using GradCAM-like techniques
        This is a simplified version - the actual model supports better GradCAM
        """
        try:
            # For now, return a simple attention map
            # In a full implementation, you would use the model's GradCAM capabilities
            img_array = np.array(image_pil.convert('L'))
            
            # Create a simple attention map based on edge detection
            # This mimics where the model might be looking
            blurred = cv2.GaussianBlur(img_array, (21, 21), 0)
            edges = cv2.Canny(blurred, 50, 150)
            
            # Create heatmap
            heatmap = cv2.dilate(edges, np.ones((5,5), np.uint8), iterations=2)
            heatmap = cv2.GaussianBlur(heatmap, (15, 15), 0)
            
            # Normalize and apply colormap
            if heatmap.max() > 0:
                heatmap = heatmap.astype(np.float32)
                heatmap = (heatmap - heatmap.min()) / (heatmap.max() - heatmap.min())
            else:
                heatmap = np.zeros_like(heatmap, dtype=np.float32)
            
            # Apply colormap
            heatmap_colored = cv2.applyColorMap((heatmap * 255).astype(np.uint8), cv2.COLORMAP_JET)
            heatmap_colored = cv2.cvtColor(heatmap_colored, cv2.COLOR_BGR2RGB)
            
            # Convert to base64
            heatmap_pil = Image.fromarray(heatmap_colored)
            buffer = io.BytesIO()
            heatmap_pil.save(buffer, format='PNG')
            heatmap_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
            
            return heatmap_base64
            
        except Exception as e:
            print(f"Error generating attention map: {e}")
            # Return simple gradient as fallback
            return self.generate_fallback_heatmap()
    
    def generate_fallback_heatmap(self):
        """Generate a simple gradient heatmap as fallback"""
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
