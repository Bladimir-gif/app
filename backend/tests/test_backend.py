"""End-to-end backend tests for Novedades Leonel API.

Covers: health, auth (admin), public catalog (products/dishes), public orders & loyalty,
public raffles, admin orders/products/dishes/loyalty/raffles/stats.
"""
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://novedades-hub.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
ADMIN_EMAIL = "admin@novedadesleonel.com"
ADMIN_PASSWORD = "admin123"


# ------------- Fixtures -------------
@pytest.fixture(scope="session")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def admin_token(http):
    r = http.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    if r.status_code != 200:
        pytest.skip(f"admin login failed: {r.status_code} {r.text}")
    return r.json()["token"]


@pytest.fixture(scope="session")
def admin_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"}


# ------------- Health -------------
class TestHealth:
    def test_root(self, http):
        r = http.get(f"{API}/")
        assert r.status_code == 200
        data = r.json()
        assert data.get("ok") is True
        assert "app" in data


# ------------- Auth -------------
class TestAuth:
    def test_login_success(self, http):
        r = http.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200, r.text
        data = r.json()
        assert "token" in data and isinstance(data["token"], str) and len(data["token"]) > 10
        assert data["user"]["email"] == ADMIN_EMAIL
        assert data["user"]["role"] == "admin"
        # cookie set
        assert "access_token" in r.cookies or any(c.name == "access_token" for c in r.cookies)

    def test_login_bad_password(self, http):
        r = http.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong"})
        assert r.status_code == 401

    def test_me_requires_admin(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_me_with_bearer(self, http, admin_headers):
        r = http.get(f"{API}/auth/me", headers=admin_headers)
        assert r.status_code == 200
        data = r.json()
        assert data["email"] == ADMIN_EMAIL
        assert data["role"] == "admin"

    def test_me_with_cookie(self, http):
        s = requests.Session()
        login = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert login.status_code == 200
        r = s.get(f"{API}/auth/me")
        assert r.status_code == 200
        assert r.json()["email"] == ADMIN_EMAIL


# ------------- Public: Products -------------
class TestPublicProducts:
    def test_list(self, http):
        r = http.get(f"{API}/products")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 1
        for p in data:
            assert p.get("active") is True
            assert "id" in p and "name" in p and "price" in p and "category" in p

    def test_filter_category_ropa(self, http):
        r = http.get(f"{API}/products", params={"category": "ropa"})
        assert r.status_code == 200
        data = r.json()
        for p in data:
            assert p["category"] == "ropa"

    def test_search_q(self, http):
        r = http.get(f"{API}/products", params={"q": "audi"})
        assert r.status_code == 200
        data = r.json()
        # If any results, name must match (case-insensitive)
        for p in data:
            assert "audi" in p["name"].lower()


# ------------- Public: Dishes -------------
class TestPublicDishes:
    def test_list_dishes(self, http):
        r = http.get(f"{API}/dishes")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 1
        for d in data:
            assert "id" in d and "name" in d and "price" in d


# ------------- Public: Orders -------------
class TestPublicOrders:
    @pytest.fixture(scope="class")
    def dishes(self, http):
        r = http.get(f"{API}/dishes")
        assert r.status_code == 200
        return [d for d in r.json() if d.get("available", True)]

    @pytest.fixture(scope="class")
    def test_phone(self):
        return f"99945{int(time.time()) % 100000:05d}"

    def test_create_order_empty_rejected(self, http):
        payload = {"customer_name": "TEST", "customer_phone": "0000000000", "items": []}
        r = http.post(f"{API}/orders", json=payload)
        assert r.status_code == 400

    def test_create_order_invalid_dish(self, http):
        payload = {
            "customer_name": "TEST_invalid",
            "customer_phone": "1234567890",
            "items": [{"dish_id": "NON_EXISTENT_ID", "name": "x", "price": 1, "qty": 1}],
        }
        r = http.post(f"{API}/orders", json=payload)
        assert r.status_code == 400

    def test_create_order_success(self, http, dishes, test_phone, request):
        assert dishes, "Need at least 1 available dish"
        d = dishes[0]
        payload = {
            "customer_name": "TEST_Cliente",
            "customer_phone": test_phone,
            "address": "Calle 1",
            "items": [{"dish_id": d["id"], "name": d["name"], "price": d["price"], "qty": 2}],
        }
        r = http.post(f"{API}/orders", json=payload)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "id" in data
        assert data["customer_phone"] == test_phone
        assert data["status"] == "pendiente"
        assert data["total"] == round(d["price"] * 2, 2)
        assert data["points_earned"] == int(d["price"] * 2)
        assert data["payment_method"] == "efectivo"
        request.config.cache.set("order_id", data["id"])
        request.config.cache.set("order_total", data["total"])
        request.config.cache.set("order_points", data["points_earned"])

    def test_lookup_orders_by_phone(self, http, test_phone):
        r = http.get(f"{API}/orders/lookup", params={"phone": test_phone})
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 1
        assert data[0]["customer_phone"] == test_phone


# ------------- Public: Loyalty -------------
class TestLoyalty:
    def test_loyalty_404(self, http):
        r = http.get(f"{API}/loyalty/0000000000_NX")
        assert r.status_code == 404

    def test_loyalty_existing(self, http, request):
        # ensure customer was created via the order test
        # use a known seeded phone or the test_phone from previous class via lookup
        # Use a brand-new customer via order
        phone = f"99950{int(time.time()) % 100000:05d}"
        # Create an order so customer exists
        dishes = http.get(f"{API}/dishes").json()
        avail = [d for d in dishes if d.get("available", True)]
        assert avail
        order = http.post(f"{API}/orders", json={
            "customer_name": "TEST_Loyalty",
            "customer_phone": phone,
            "items": [{"dish_id": avail[0]["id"], "name": avail[0]["name"], "price": avail[0]["price"], "qty": 1}],
        })
        assert order.status_code == 200
        r = http.get(f"{API}/loyalty/{phone}")
        assert r.status_code == 200
        data = r.json()
        assert "customer" in data and "recent_orders" in data
        assert data["customer"]["phone"] == phone
        assert isinstance(data["recent_orders"], list)


# ------------- Public: Raffles -------------
class TestRaffles:
    def test_list_raffles(self, http):
        r = http.get(f"{API}/raffles")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_list_only_active(self, http):
        r = http.get(f"{API}/raffles", params={"only_active": "true"})
        assert r.status_code == 200
        data = r.json()
        for x in data:
            assert x["status"] == "activa"

    def test_enter_raffle(self, http):
        r = http.get(f"{API}/raffles", params={"only_active": "true"})
        actives = r.json()
        if not actives:
            pytest.skip("no active raffle to enter")
        rid = actives[0]["id"]
        phone = f"99960{int(time.time()) % 100000:05d}"
        r = http.post(f"{API}/raffles/{rid}/enter", json={"name": "TEST_Raffler", "phone": phone})
        assert r.status_code == 200, r.text
        data = r.json()
        assert data.get("ok") is True
        assert data.get("ticket", "").startswith("L-")

    def test_enter_unknown_raffle(self, http):
        r = http.post(f"{API}/raffles/NON_EXISTENT/enter", json={"name": "x", "phone": "1"})
        assert r.status_code == 404


# ------------- Admin: Orders + Loyalty credit -------------
class TestAdminOrders:
    def test_admin_orders_requires_auth(self):
        r = requests.get(f"{API}/admin/orders")
        assert r.status_code == 401

    def test_admin_orders_with_token(self, http, admin_headers):
        r = http.get(f"{API}/admin/orders", headers=admin_headers)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_status_flow_credits_points_on_entregado(self, http, admin_headers):
        # Create a fresh order
        phone = f"99970{int(time.time()) % 100000:05d}"
        dishes = http.get(f"{API}/dishes").json()
        avail = [d for d in dishes if d.get("available", True)]
        d = avail[0]
        oresp = http.post(f"{API}/orders", json={
            "customer_name": "TEST_Flow",
            "customer_phone": phone,
            "items": [{"dish_id": d["id"], "name": d["name"], "price": d["price"], "qty": 3}],
        })
        assert oresp.status_code == 200
        order = oresp.json()
        oid = order["id"]
        expected_points = order["points_earned"]
        expected_total = order["total"]

        # Customer pre-state (created on order)
        pre = http.get(f"{API}/loyalty/{phone}").json()["customer"]
        assert pre["points"] == 0
        assert pre["orders_count"] == 0

        # Move to aceptado
        r = http.patch(f"{API}/admin/orders/{oid}/status", headers=admin_headers,
                       json={"status": "aceptado"})
        assert r.status_code == 200
        assert r.json()["status"] == "aceptado"

        # Move to entregado
        r = http.patch(f"{API}/admin/orders/{oid}/status", headers=admin_headers,
                       json={"status": "entregado"})
        assert r.status_code == 200
        assert r.json()["status"] == "entregado"

        # Verify loyalty credited
        post = http.get(f"{API}/loyalty/{phone}").json()["customer"]
        assert post["points"] == expected_points
        assert post["orders_count"] == 1
        assert abs(post["total_spent"] - expected_total) < 0.01
        assert post["tier"] in ("bronce", "plata", "oro")


# ------------- Admin: Products CRUD -------------
class TestAdminProducts:
    def test_create_update_delete(self, http, admin_headers):
        # CREATE
        payload = {
            "name": f"TEST_Prod_{uuid.uuid4().hex[:6]}",
            "category": "ropa",
            "price": 199.5,
            "description": "Test product",
            "stock": {"local1": 3, "local2": 2},
            "active": True,
        }
        r = http.post(f"{API}/admin/products", headers=admin_headers, json=payload)
        assert r.status_code == 200, r.text
        prod = r.json()
        pid = prod["id"]
        assert prod["name"] == payload["name"]
        assert prod["price"] == 199.5

        # GET via public list (filter by name)
        r = http.get(f"{API}/products", params={"q": payload["name"]})
        assert r.status_code == 200
        assert any(p["id"] == pid for p in r.json())

        # UPDATE
        upd = {**payload, "price": 250.0, "name": payload["name"] + "_upd"}
        r = http.put(f"{API}/admin/products/{pid}", headers=admin_headers, json=upd)
        assert r.status_code == 200
        assert r.json()["price"] == 250.0
        assert r.json()["name"] == upd["name"]

        # DELETE
        r = http.delete(f"{API}/admin/products/{pid}", headers=admin_headers)
        assert r.status_code == 200
        # confirm gone
        r = http.delete(f"{API}/admin/products/{pid}", headers=admin_headers)
        assert r.status_code == 404


# ------------- Admin: Dishes availability -------------
class TestAdminDishes:
    def test_toggle_availability(self, http, admin_headers):
        dishes = http.get(f"{API}/dishes").json()
        assert dishes
        did = dishes[0]["id"]
        # disable
        r = http.patch(f"{API}/admin/dishes/{did}/availability",
                       headers=admin_headers, params={"available": "false"})
        assert r.status_code == 200
        assert r.json()["available"] is False
        # public list should not include it when only_available
        public = http.get(f"{API}/dishes", params={"only_available": "true"}).json()
        assert all(d["id"] != did for d in public)
        # re-enable
        r = http.patch(f"{API}/admin/dishes/{did}/availability",
                       headers=admin_headers, params={"available": "true"})
        assert r.status_code == 200
        assert r.json()["available"] is True


# ------------- Admin: Loyalty adjust -------------
class TestAdminLoyalty:
    def test_adjust_points(self, http, admin_headers):
        # Create a customer via order
        phone = f"99980{int(time.time()) % 100000:05d}"
        dishes = http.get(f"{API}/dishes").json()
        d = [x for x in dishes if x.get("available", True)][0]
        http.post(f"{API}/orders", json={
            "customer_name": "TEST_Adj",
            "customer_phone": phone,
            "items": [{"dish_id": d["id"], "name": d["name"], "price": d["price"], "qty": 1}],
        })
        # Add 600 points -> should become "plata"
        r = http.post(f"{API}/admin/loyalty/adjust", headers=admin_headers,
                      json={"phone": phone, "delta_points": 600, "reason": "promo"})
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["points"] == 600
        assert data["tier"] == "plata"

        # Subtract 200 -> 400 -> bronce
        r = http.post(f"{API}/admin/loyalty/adjust", headers=admin_headers,
                      json={"phone": phone, "delta_points": -200})
        assert r.status_code == 200
        assert r.json()["points"] == 400
        assert r.json()["tier"] == "bronce"

    def test_adjust_unknown_customer(self, http, admin_headers):
        r = http.post(f"{API}/admin/loyalty/adjust", headers=admin_headers,
                      json={"phone": "NON_EXISTENT_PHONE", "delta_points": 10})
        assert r.status_code == 404


# ------------- Admin: Raffles draw -------------
class TestAdminRaffles:
    def test_draw_with_no_participants_fails(self, http, admin_headers):
        # Create a fresh raffle with no participants
        payload = {"title": f"TEST_Rifa_{uuid.uuid4().hex[:6]}", "prize": "Premio test", "ticket_price": 0}
        r = http.post(f"{API}/admin/raffles", headers=admin_headers, json=payload)
        assert r.status_code == 200
        rid = r.json()["id"]
        r = http.post(f"{API}/admin/raffles/{rid}/draw", headers=admin_headers)
        assert r.status_code == 400
        # cleanup
        http.delete(f"{API}/admin/raffles/{rid}", headers=admin_headers)

    def test_draw_with_participants_picks_winner(self, http, admin_headers):
        # Create raffle, add 2 participants, draw
        payload = {"title": f"TEST_Rifa_{uuid.uuid4().hex[:6]}", "prize": "Premio test", "ticket_price": 0}
        r = http.post(f"{API}/admin/raffles", headers=admin_headers, json=payload)
        rid = r.json()["id"]
        for i in range(2):
            phone = f"99990{int(time.time()) % 1000:03d}{i}"
            http.post(f"{API}/raffles/{rid}/enter", json={"name": f"T{i}", "phone": phone})
        r = http.post(f"{API}/admin/raffles/{rid}/draw", headers=admin_headers)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data["status"] == "finalizada"
        assert data["winner"] is not None
        assert "ticket" in data["winner"]
        # cleanup
        http.delete(f"{API}/admin/raffles/{rid}", headers=admin_headers)


# ------------- Admin: Stats -------------
class TestAdminStats:
    def test_stats_requires_auth(self):
        r = requests.get(f"{API}/admin/stats")
        assert r.status_code == 401

    def test_stats_shape(self, http, admin_headers):
        r = http.get(f"{API}/admin/stats", headers=admin_headers)
        assert r.status_code == 200
        data = r.json()
        keys = ["pending_orders", "accepted_orders", "delivered_orders",
                "revenue_total", "products_count", "customers_count",
                "active_raffles", "low_stock"]
        for k in keys:
            assert k in data, f"missing {k}"
        assert isinstance(data["pending_orders"], int)
        assert isinstance(data["revenue_total"], (int, float))
