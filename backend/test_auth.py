import sys
from pathlib import Path
from fastapi.testclient import TestClient

BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

from app.main import app

client = TestClient(app)

def run_tests():
    print("1. Testing GET /health...")
    res = client.get("/health")
    assert res.status_code == 200, f"Health check failed: {res.text}"
    health_data = res.json()
    print("Health response:", health_data)
    assert health_data["status"] == "healthy"
    assert health_data["database"] == "connected"

    print("\n2. Testing POST /api/v1/auth/register (Citizen)...")
    phone = "9876543210"
    reg_payload = {
        "phone_number": phone,
        "password": "Password123!",
        "role": "CITIZEN"
    }
    # Might already exist if run repeatedly
    res = client.post("/api/v1/auth/register", json=reg_payload)
    if res.status_code == 400 and "already exists" in res.text:
        print("User already exists, proceeding to login test.")
    else:
        assert res.status_code == 201, f"Registration failed: {res.text}"
        data = res.json()
        print("Registration success:", data)
        assert "access_token" in data
        assert data["role"] == "CITIZEN"

    print("\n3. Testing POST /api/v1/auth/login...")
    login_payload = {
        "phone_number": phone,
        "password": "Password123!"
    }
    res = client.post("/api/v1/auth/login", json=login_payload)
    assert res.status_code == 200, f"Login failed: {res.text}"
    login_data = res.json()
    print("Login success:", login_data)
    token = login_data["access_token"]
    assert token is not None

    print("\n4. Testing GET /api/v1/auth/me with Bearer token...")
    headers = {"Authorization": f"Bearer {token}"}
    res = client.get("/api/v1/auth/me", headers=headers)
    assert res.status_code == 200, f"Auth me failed: {res.text}"
    me_data = res.json()
    print("User profile /me:", me_data)
    assert me_data["phone_number"] == phone
    assert me_data["role"] == "CITIZEN"

    print("\n5. Testing invalid credentials...")
    bad_login = {
        "phone_number": phone,
        "password": "WrongPassword!"
    }
    res = client.post("/api/v1/auth/login", json=bad_login)
    assert res.status_code == 401, f"Expected 401, got {res.status_code}"
    print("Invalid credentials properly rejected with 401.")

    print("\n6. Testing POST /api/v1/auth/register (Panchayat Official)...")
    panchayat_phone = "9988776655"
    p_payload = {
        "phone_number": panchayat_phone,
        "password": "OfficialSecurePass123!",
        "role": "PANCHAYAT_OFFICIAL"
    }
    res = client.post("/api/v1/auth/register", json=p_payload)
    if res.status_code == 201:
        p_data = res.json()
        print("Panchayat official registered:", p_data)
        assert p_data["role"] == "PANCHAYAT_OFFICIAL"
    elif res.status_code == 400:
        print("Panchayat official already exists.")

    print("\nAll backend auth & health tests passed successfully!")

if __name__ == "__main__":
    run_tests()
