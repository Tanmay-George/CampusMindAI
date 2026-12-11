
from app.database import SessionLocal
from app.models import Building


sample_buildings = [
    {
        "code": "CS001",
        "name": "Computer Science Block",
        "building_type": "Academic",
        "location": "Main Campus"
    },
    {
        "code": "LIB001",
        "name": "Central Library",
        "building_type": "Library",
        "location": "Main Campus"
    },
    {
        "code": "HOST001",
        "name": "Boys Hostel",
        "building_type": "Hostel",
        "location": "North Campus"
    },
    {
        "code": "LAB001",
        "name": "Research Laboratory",
        "building_type": "Laboratory",
        "location": "Main Campus"
    },
    {
        "code": "ADMIN001",
        "name": "Administrative Block",
        "building_type": "Administrative",
        "location": "Main Campus"
    }
]


db = SessionLocal()

try:
    for item in sample_buildings:

        existing = db.query(Building).filter(
            Building.code == item["code"]
        ).first()

        if existing is None:
            db.add(Building(**item))

    db.commit()

    print("Five sample building records checked successfully.")

finally:
    db.close()
