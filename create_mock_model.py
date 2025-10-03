# Python script to create a mock TensorFlow Lite model for demo purposes
import numpy as np
import tensorflow as tf
import json
import os

def create_mock_model():
    """Creates a mock TensorFlow Lite model for demo purposes."""
    
    # Create a simple model
    model = tf.keras.Sequential([
        tf.keras.layers.Input(shape=(224, 224, 3)),
        tf.keras.layers.Conv2D(32, 3, activation='relu'),
        tf.keras.layers.GlobalAveragePooling2D(),
        tf.keras.layers.Dense(64, activation='relu'),
        tf.keras.layers.Dense(3, activation='softmax')  # 3 classes
    ])
    
    # Compile the model
    model.compile(
        optimizer='adam',
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    # Create some dummy training data
    dummy_x = np.random.random((10, 224, 224, 3))
    dummy_y = tf.keras.utils.to_categorical(np.random.randint(0, 3, 10), 3)
    
    # Train for one epoch (just to initialize weights)
    model.fit(dummy_x, dummy_y, epochs=1, verbose=0)
    
    # Convert to TensorFlow Lite
    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    tflite_model = converter.convert()
    
    # Save the TFLite model
    model_dir = os.path.join('backend', 'model')
    os.makedirs(model_dir, exist_ok=True)
    
    with open(os.path.join(model_dir, 'bonewatch.tflite'), 'wb') as f:
        f.write(tflite_model)
    
    print("✅ Mock TensorFlow Lite model created successfully!")
    print(f"   Saved to: {os.path.join(model_dir, 'bonewatch.tflite')}")
    print(f"   Model size: {len(tflite_model)} bytes")
    
    # Verify the model works
    interpreter = tf.lite.Interpreter(model_content=tflite_model)
    interpreter.allocate_tensors()
    
    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()
    
    print(f"   Input shape: {input_details[0]['shape']}")
    print(f"   Output shape: {output_details[0]['shape']}")
    
    # Test inference
    test_input = np.random.random((1, 224, 224, 3)).astype(np.float32)
    interpreter.set_tensor(input_details[0]['index'], test_input)
    interpreter.invoke()
    output = interpreter.get_tensor(output_details[0]['index'])
    
    print(f"   Test prediction: {output[0]}")
    print("\n🎯 Model is ready for demo use!")
    print("   Note: This is a mock model for demonstration only.")
    print("   Replace with a real trained model for actual use.")

if __name__ == "__main__":
    print("🦴 BoneWatch - Creating Mock AI Model")
    print("=" * 50)
    
    try:
        create_mock_model()
    except Exception as e:
        print(f"❌ Error creating model: {e}")
        print("   Make sure TensorFlow is installed: pip install tensorflow")
