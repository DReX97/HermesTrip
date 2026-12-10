import os
from pathlib import Path

from sqlalchemy import URL, create_engine, event
from sqlalchemy.orm import DeclarativeBase, sessionmaker


# Create a SQLite engine with foreign key checks enabled
def create_sqlite_engine(path):
    url = URL.create("sqlite", database=str(path))
    db_engine = create_engine(
        url, connect_args={"check_same_thread": False}
    )

    @event.listens_for(db_engine, "connect")
    def enable_foreign_keys(connection, _):
        cursor = connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    return db_engine


# Use a local database unless a different path is configured
DATABASE_PATH = Path(os.getenv(
    "HERMESTRIP_DB_PATH",
    str(Path(__file__).resolve().parent / "hermestrip.db")
)).resolve()

engine = create_sqlite_engine(DATABASE_PATH)
SessionLocal = sessionmaker(bind=engine)


# Base class for database models
class Base(DeclarativeBase):
    pass


# Open and close a database session for each request
def get_db():
    with SessionLocal() as db:
        yield db
