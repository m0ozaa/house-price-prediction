from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.api.routes.prediction import router as prediction_router
from app.services.inference import model_service
from app.utils.logging_config import logger


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup phase: Load ML model pipeline into memory
    logger.info("Starting up PropertyValuer API engine...")
    if not model_service.is_ready():
        model_service.load_model()
        logger.info("ML inference model loaded successfully.")
    yield
    # Cleanup on shutdown
    logger.info("Shutting down PropertyValuer API engine...")


app = FastAPI(
    title="PropertyValuer API",
    version="1.0.0",
    description="REST API service for real estate valuation and house price estimation.",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS for local development & frontend application
allowed_origins = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register endpoints
app.include_router(prediction_router, prefix=settings.API_V1_STR)
app.include_router(prediction_router, prefix="")


@app.get("/", tags=["System"])
async def root():
    return {
        "status": "online",
        "service": "PropertyValuer API",
        "version": "1.0.0",
        "endpoints": {
            "docs": "/docs",
            "health": "/health",
            "predict": f"{settings.API_V1_STR}/predict"
        }
    }