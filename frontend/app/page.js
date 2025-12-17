"use client"
import { useState } from 'react';
import './globals.css';

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleCheck = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    
    const formData = new FormData(e.target);
    const data = {
      pregnancies: parseFloat(formData.get('pregnancies')) || 0,
      glucose: parseFloat(formData.get('glucose')) || 0,
      bp: parseFloat(formData.get('bp')) || 0,
      skin: parseFloat(formData.get('skin')) || 0,
      insulin: parseFloat(formData.get('insulin')) || 0,
      bmi: parseFloat(formData.get('bmi')) || 0,
      dpf: parseFloat(formData.get('dpf')) || 0,
      age: parseFloat(formData.get('age')) || 0,
    };

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error('Server error');
      }
      
      const resData = await response.json();
      setResult(resData);
    } catch (error) {
      alert("Gagal menghubungi server AI. Pastikan backend sudah berjalan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Particles */}
      <div className="particles">
        {[...Array(20)].map((_, i) => (
          <div 
            key={i} 
            className="particle" 
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 15}s`,
              animationDuration: `${15 + Math.random() * 10}s`,
            }}
          />
        ))}
      </div>

      <main className="container">
        {/* Header */}
        <header className="header">
          <h1>🩺 Diabetes Prediction</h1>
          <p>Sistem prediksi diabetes berbasis AI menggunakan Ensemble Machine Learning</p>
        </header>

        {/* Form Card */}
        <div className="glass-card">
          <form onSubmit={handleCheck}>
            <div className="form-grid">
              <div className="form-group">
                <label>
                  <span className="icon">🤰</span>
                  Pregnancies
                </label>
                <input 
                  type="number" 
                  name="pregnancies" 
                  placeholder="Jumlah kehamilan"
                  min="0"
                  step="1"
                  required 
                />
              </div>

              <div className="form-group">
                <label>
                  <span className="icon">🩸</span>
                  Glucose
                </label>
                <input 
                  type="number" 
                  name="glucose" 
                  placeholder="Kadar glukosa (mg/dL)"
                  min="0"
                  required 
                />
              </div>

              <div className="form-group">
                <label>
                  <span className="icon">❤️</span>
                  Blood Pressure
                </label>
                <input 
                  type="number" 
                  name="bp" 
                  placeholder="Tekanan darah (mm Hg)"
                  min="0"
                  required 
                />
              </div>

              <div className="form-group">
                <label>
                  <span className="icon">📏</span>
                  Skin Thickness
                </label>
                <input 
                  type="number" 
                  name="skin" 
                  placeholder="Ketebalan kulit (mm)"
                  min="0"
                  required 
                />
              </div>

              <div className="form-group">
                <label>
                  <span className="icon">💉</span>
                  Insulin
                </label>
                <input 
                  type="number" 
                  name="insulin" 
                  placeholder="Kadar insulin (µU/mL)"
                  min="0"
                  required 
                />
              </div>

              <div className="form-group">
                <label>
                  <span className="icon">⚖️</span>
                  BMI
                </label>
                <input 
                  type="number" 
                  name="bmi" 
                  placeholder="Body Mass Index"
                  min="0"
                  step="0.1"
                  required 
                />
              </div>

              <div className="form-group">
                <label>
                  <span className="icon">🧬</span>
                  Diabetes Pedigree
                </label>
                <input 
                  type="number" 
                  name="dpf" 
                  placeholder="Fungsi silsilah diabetes"
                  min="0"
                  step="0.001"
                  required 
                />
              </div>

              <div className="form-group">
                <label>
                  <span className="icon">🎂</span>
                  Age
                </label>
                <input 
                  type="number" 
                  name="age" 
                  placeholder="Usia (tahun)"
                  min="1"
                  max="120"
                  required 
                />
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Menganalisis...
                </>
              ) : (
                <>
                  Cek Diagnosa
                </>
              )}
            </button>
          </form>

          {/* Result */}
          {result && (
            <div className={`result-card ${result.status === 'Positif' ? 'positive' : 'negative'}`}>
              <div className="result-icon">
                {result.status === 'Positif' ? '⚠️' : '✅'}
              </div>
              <div className="result-status">
                Diabetes: {result.status}
              </div>
              <div className="result-confidence">
                Tingkat Keyakinan: <strong>{result.confidence}%</strong>
              </div>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="info-section">
          <p>
            ⚡ Powered by XGBoost + CatBoost Ensemble Model
          </p>
        </div>
      </main>
    </>
  );
}
