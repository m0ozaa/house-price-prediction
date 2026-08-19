# 🏡 PropertyValuer — House Price Prediction Web App

A full-stack machine learning application built to estimate house prices. The project covers the whole process: downloading and cleaning messy data, training ML models, creating an API with FastAPI, and building a simple dashboard for users.

---

## 💡 What This Project Does

This app takes basic information about a property (location, area, floor number, furnished status, bathrooms, etc.) and predicts its market price. 

### Key Features & Workflow:

1. **Data Preprocessing & Modeling (`notebooks/`)**
   - Cleaned messy fields like text-based price values (`42 Lac`, `1.4 Cr`) and converted them to standard numeric values.
   - Handled area units by converting alles into square feet (`sqft`).
   - Performed Exploratory Data Analysis (EDA) using visual plots to understand distributions and price trends.
   - Built an end-to-end Scikit-Learn `Pipeline` with `ColumnTransformer` to handle missing data, scale numeric features, and encode categorical inputs.
   - Trained and compared multiple algorithms (**Linear Regression** vs **Random Forest Regressor**), then exported the final pipeline as `house_price.pkl`.

2. **Backend API (`backend/`)**
   - Built a lightweight REST API using **FastAPI**.
   - Validates user input schemas using Pydantic.
   - Exposes prediction endpoints and loads the trained `.pkl` model into memory on startup for fast inference.

3. **User Interface (`frontend/`)**
   - A clean, responsive frontend dashboard where users can select property options from dropdowns and view estimated property values in real-time.

---

## 📁 Project Structure

```text
house-price-project/
├── data/
│   └── house_prices.csv        # Kaggle dataset
├── notebooks/
│   ├── house_price_model.ipynb # Data cleaning, EDA, and model training
│   └── locations.json          # Exported top locations list
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   │       └── prediction.py
│   │   ├── core/
│   │   │   └── config.py
│   │   ├── schemas/
│   │   │   └── prediction.py
│   │   ├── services/
│   │   │   ├── inference.py
│   │   │   └── preprocessing.py
│   │   └── main.py
│   ├── models/
│   │   └── house_price.pkl     # Exported pipeline model
│   ├── tests/
│   │   └── test_prediction.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .gitignore
└── README.md
