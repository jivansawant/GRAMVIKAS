import sys
from pathlib import Path
from fastapi.testclient import TestClient

BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

from app.main import app

client = TestClient(app)

def test_villages_and_profiles_and_schemes():
    print("1. Testing GET /api/v1/villages...")
    res = client.get("/api/v1/villages")
    assert res.status_code == 200, f"Failed: {res.text}"
    villages = res.json()
    assert len(villages) >= 5, f"Expected at least 5 default villages, got {len(villages)}"
    print(f"Retrieved {len(villages)} villages. Sample:", villages[0])
    village_id = villages[0]["id"]

    print("\n2. Logging in as Citizen to test profile CRUD...")
    # Register or login citizen
    phone = "9876543210"
    reg_payload = {"phone_number": phone, "password": "Password123!", "role": "CITIZEN"}
    client.post("/api/v1/auth/register", json=reg_payload)
    
    login_res = client.post("/api/v1/auth/login", json={"phone_number": phone, "password": "Password123!"})
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    print("\n3. Testing PUT /api/v1/profile (Create profile)...")
    profile_payload = {
        "full_name": "Ramesh Kisan Patil",
        "age": 42,
        "occupation": "farmer",
        "income_range": 180000,
        "land_ownership": 3.5,
        "village_id": village_id
    }
    put_res = client.put("/api/v1/profile", json=profile_payload, headers=headers)
    assert put_res.status_code == 200, f"Profile create/update failed: {put_res.text}"
    prof_data = put_res.json()
    print("Profile created/updated:", prof_data)
    assert prof_data["full_name"] == "Ramesh Kisan Patil"
    assert prof_data["occupation"] == "farmer"
    assert prof_data["income_range"] == 180000

    print("\n4. Testing GET /api/v1/profile (Retrieve profile)...")
    get_res = client.get("/api/v1/profile", headers=headers)
    assert get_res.status_code == 200, f"Profile get failed: {get_res.text}"
    retrieved = get_res.json()
    assert retrieved["full_name"] == "Ramesh Kisan Patil"
    assert retrieved["village"]["name"] == villages[0]["name"]
    print("Retrieved linked profile successfully with village relation.")

    print("\n5. Testing POST /api/v1/schemes/sync...")
    sync_res = client.post("/api/v1/schemes/sync")
    assert sync_res.status_code == 200, f"Sync failed: {sync_res.text}"
    sync_data = sync_res.json()
    print("Sync response:", sync_data)
    assert sync_data["synced_count"] >= 8

    print("\n6. Testing GET /api/v1/schemes (List schemes)...")
    schemes_res = client.get("/api/v1/schemes")
    assert schemes_res.status_code == 200, f"Schemes list failed: {schemes_res.text}"
    schemes_data = schemes_res.json()
    print(f"Total schemes available: {schemes_data['total']}")
    assert schemes_data["total"] >= 8

    print("\n7. Testing GET /api/v1/schemes with search and category filters...")
    filter_res = client.get("/api/v1/schemes?category=Agriculture&search_query=Kisan")
    assert filter_res.status_code == 200, f"Filter failed: {filter_res.text}"
    filtered = filter_res.json()
    print(f"Filtered results count: {filtered['total']}")
    assert filtered["total"] >= 1

    first_scheme_id = schemes_data["items"][0]["id"]
    print(f"\n8. Testing GET /api/v1/schemes/{first_scheme_id} (Detail view)...")
    detail_res = client.get(f"/api/v1/schemes/{first_scheme_id}")
    assert detail_res.status_code == 200, f"Detail failed: {detail_res.text}"
    detail = detail_res.json()
    print("Scheme detail:", detail["name"], "| Eligibility:", detail["eligibility_json"])
    assert "target_occupations" in detail["eligibility_json"]

    print("\n9. Testing GET /api/v1/schemes/meta/categories...")
    cat_res = client.get("/api/v1/schemes/meta/categories")
    assert cat_res.status_code == 200
    categories = cat_res.json()
    print("Categories:", categories)
    assert "Agriculture" in categories

    print("\nAll Backend tests for Villages, Profiles, and Schemes passed successfully!")

if __name__ == "__main__":
    test_villages_and_profiles_and_schemes()
