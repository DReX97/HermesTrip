import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from database import Base, create_sqlite_engine, get_db
from main import app


# Use a separate temporary database for each test
@pytest.fixture
def trip_client(tmp_path):
    engine = create_sqlite_engine(tmp_path / "test.db")
    Base.metadata.create_all(engine)

    def override_get_db():
        with Session(engine) as db:
            yield db

    app.dependency_overrides[get_db] = override_get_db
    client = TestClient(app)

    try:
        yield client, engine
    finally:
        client.close()
        app.dependency_overrides.pop(get_db, None)
        engine.dispose()


# Provide sample trip data for testing
@pytest.fixture
def trip_data():
    return {
        "name": "Paris holiday",
        "destination": "Paris",
        "start_date": "2027-01-10",
        "end_date": "2027-01-15",
        "budget": "1000.25"
    }
