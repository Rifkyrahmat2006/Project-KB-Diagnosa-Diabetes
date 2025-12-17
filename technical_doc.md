# Technical Documentation

## 1. Arsitektur Sistem

Sistem ini menggunakan pemisahan tanggung jawab (*Decoupled Architecture*):

* **Frontend (Next.js):** Menangani User Interface dan input data pasien.
* **Backend (FastAPI):** Menangani logika AI, preprocessing data, dan menjalankan model Ensemble.
* **Data Flow:** Next.js mengirim data JSON \rightarrow FastAPI memproses \rightarrow FastAPI mengembalikan hasil prediksi \rightarrow Next.js menampilkan hasil.

---

## 2. Struktur Folder Proyek

Disarankan menggunakan satu Repo GitHub dengan dua folder utama:

```text
diabetes-app/
├── backend/            # Deploy ke Railway
│   ├── main.py
│   ├── model.pkl       # Dari Colab
│   ├── scaler.pkl      # Dari Colab
│   ├── selector.pkl    # Dari Colab
│   ├── medians.pkl     # Dari Colab
│   └── requirements.txt
└── frontend/           # Deploy ke Vercel
    ├── app/
    ├── .env.local
    └── package.json

```

---

## 3. Implementasi Backend (Python)

### A. Requirements (`requirements.txt`)

Daftar library yang dibutuhkan Railway untuk menjalankan XGBoost, CatBoost, dan Scikit-Learn.

```text
fastapi
uvicorn
pandas
numpy
scikit-learn
joblib
xgboost
catboost
pydantic

```

### B. Logic API (`main.py`)

Pastikan semua file `.pkl` sudah berada di folder yang sama dengan file ini.

```python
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

```

---

## 4. Implementasi Frontend (Next.js)

### A. Environment Variable (`.env.local`)

Simpan URL API Railway kamu di sini.

```env
NEXT_PUBLIC_API_URL=https://backend-your-project.up.railway.app

```

### B. Form Component (`app/page.js`)

Gunakan React `useState` untuk menangani form dan respons.

```javascript
"use client"
import { useState } from 'react';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleCheck = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const resData = await response.json();
      setResult(resData);
    } catch (error) {
      alert("Gagal menghubungi server AI");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="p-10">
      <h1>Diabetes Prediction Tool</h1>
      <form onSubmit={handleCheck} className="grid gap-4 max-w-md">
        <input name="glucose" type="number" placeholder="Glucose" required className="border p-2"/>
        <input name="bmi" type="number" step="0.1" placeholder="BMI" required className="border p-2"/>
        {/* Tambahkan input lainnya sesuai PatientData schema */}
        <button type="submit" disabled={loading} className="bg-blue-500 text-white p-2">
          {loading ? "Menghitung..." : "Cek Diagnosa"}
        </button>
      </form>

      {result && (
        <div className="mt-5 p-4 border bg-gray-50">
          <h2>Hasil: {result.status}</h2>
          <p>Tingkat Keyakinan: {result.confidence}%</p>
        </div>
      )}
    </main>
  );
}

```

---

## 5. Deployment Guide

1. **Backend (Railway):**
* Buat project baru di Railway.
* Hubungkan dengan folder `backend` di GitHub.
* Railway akan otomatis menjalankan `uvicorn main:app`.
* Ambil URL publik yang diberikan Railway.


2. **Frontend (Vercel):**
* Deploy folder `frontend` ke Vercel.
* **Penting:** Tambahkan `NEXT_PUBLIC_API_URL` di Settings > Environment Variables di dashboard Vercel sebelum menekan tombol deploy.
