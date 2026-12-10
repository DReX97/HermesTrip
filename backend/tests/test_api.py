from fastapi import FastAPI

# Create the FastAPI application
app = FastAPI(
    title="HermesTrip API",
    description="Travel itinerary and budget management API",
    version="1.0.0"
)


# Return a welcome message
@app.get("/")
def root():
    return {"message": "Welcome to HermesTrip API"}


# Check if the backend is running
@app.get("/health")
def health_check():
    return {"status": "healthy"}
