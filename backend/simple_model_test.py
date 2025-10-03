#!/usr/bin/env python3

import sys
print("Testing simplified HuggingFace bone age model loading...")

try:
    from transformers import AutoModel
    print("✓ Transformers imported successfully")
    
    print("Loading bone age model (this may take a while)...")
    model = AutoModel.from_pretrained("ianpan/bone-age", trust_remote_code=True)
    print("✓ Model loaded successfully!")
    
    print("Testing model inference methods...")
    # Check if the model has the expected methods
    if hasattr(model, 'preprocess'):
        print("✓ Model has preprocess method")
    else:
        print("⚠️ Model doesn't have preprocess method")
        
    if hasattr(model, 'forward'):
        print("✓ Model has forward method")
    else:
        print("⚠️ Model doesn't have forward method")
    
    print("\n✓ Model loaded and ready for inference!")
    
    # Test model architecture
    print(f"Model type: {type(model)}")
    print(f"Model device: next(model.parameters()).device")
    
except Exception as e:
    print(f"✗ Error: {e}")
    sys.exit(1)

print("🎉 HuggingFace bone age model test completed successfully!")
