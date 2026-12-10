from fastapi import FastAPI

app = FastAPI(
    title="HermesTrip API",
    description="Travel itinerary and budget management API",
    version="1.0.0"
)


@app.get("/")
def root():
    return {"message": "Welcome to HermesTrip API"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}
