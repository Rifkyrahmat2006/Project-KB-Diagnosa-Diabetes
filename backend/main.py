from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Diabetes Prediction API")

# Setup CORS agar bisa diakses Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load artifacts dari Colab
model = joblib.load('model.pkl')
scaler = joblib.load('scaler.pkl')
selector = joblib.load('selector.pkl')
medians = joblib.load('medians.pkl')

class PatientData(BaseModel):
    pregnancies: float
    glucose: float
    bp: float
    skin: float
    insulin: float
    bmi: float
    dpf: float
    age: float

@app.get("/")
async def root():
    return {"message": "Diabetes Prediction API is running", "status": "healthy"}

@app.post("/predict")
async def predict(data: PatientData):
    # 1. Parsing input ke DataFrame
    df_input = pd.DataFrame([data.dict().values()], 
                            columns=["Pregnancies", "Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI", "DiabetesPedigreeFunction", "Age"])
    
    # 2. Preprocessing: Handle Zero Values
    cols_check = ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"]
    for col in cols_check:
        if df_input[col].iloc[0] == 0:
            df_input[col] = medians[col]

    # 3. Scaling & Feature Selection
    data_scaled = scaler.transform(df_input)
    data_final = selector.transform(data_scaled)
    
    # 4. Inference
    prediction = model.predict(data_final)[0]
    probability = model.predict_proba(data_final)[0][1]
    
    return {
        "status": "Positif" if prediction == 1 else "Negatif",
        "confidence": round(float(probability) * 100, 2)
    }
