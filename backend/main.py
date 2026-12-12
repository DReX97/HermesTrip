from contextlib import asynccontextmanager

from fastapi import FastAPI

from database import Base, engine
from routers import trips, activities, expenses


# Create database tables when the application starts
@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


# Create the FastAPI application
app = FastAPI(
    title="HermesTrip API",
    description="Travel itinerary and budget management API",
    version="1.0.0",
    lifespan=lifespan
)

# Register API routers
app.include_router(trips.router)
app.include_router(activities.router)
app.include_router(expenses.router)


# Return a welcome message
@app.get("/")
def root():
    return {"message": "Welcome to HermesTrip API"}


# Check if the backend is running
@app.get("/health")
def health_check():
    return {"status": "healthy"}
