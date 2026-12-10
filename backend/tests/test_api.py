from fastapi.testclient import TestClient

from main import app

# Create a client for testing the API
client = TestClient(app)


# Test the health check endpoint
def test_health_check():
    response = client.get("/health")

    # Check the status code and response
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}
