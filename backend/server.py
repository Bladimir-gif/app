"""Novedades Leonel – FastAPI backend."""
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import logging
import random
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Response, Request
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient

from auth_utils import (
    verify_password,
    create_access_token,
    require_admin,
)
from models import (
    LoginIn,
    UserOut,
    ProductIn,
    Product,
    DishIn,
    Dish,
    OrderIn,
    Order,
    OrderItem,
    OrderStatusUpdate,
    Customer,
    LoyaltyAdjust,
    RaffleIn,
    Raffle,
    RaffleEntry,
)
from seed import seed_admin, seed_demo

# ---------------- DB ----------------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

# ---------------- App ----------------
app = FastAPI(title="Novedades Leonel API")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("novedades")


# ---------------- Helpers ----------------
def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _strip_id(doc: dict) -> dict:
    if doc is None:
        return doc
    doc.pop("_id", None)
    return doc


def _tier_from_points(points: int) -> str:
    if points >= 2000:
        return "oro"
    if points >= 500:
        return "plata"
    return "bronce"


async def _get_or_create_customer(phone: str, name: str = "") -> dict:
    existing = await db.customers.find_one({"phone": phone}, {"_id": 0})
    if existing:
        if name and not existing.get("name"):
            await db.customers.update_one({"phone": phone}, {"$set": {"name": name}})
            existing["name"] = name
        return existing
    customer = Customer(phone=phone, name=name).model_dump()
    await db.customers.insert_one(customer)
    return _strip_id(customer)


# ---------------- AUTH ----------------
@api.post("/auth/login")
async def login(data: LoginIn, response: Response):
    email = data.email.strip().lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")

    token = create_access_token(user["id"], user["email"])
    response.set_cookie(
        key="access_token", value=token, httponly=True, secure=False, samesite="lax",
        max_age=12 * 3600, path="/",
    )
    return {
        "token": token,
        "user": {"id": user["id"], "email": user["email"], "name": user["name"], "role": user["role"]},
    }


@api.post("/auth/logout")
async def logout(response: Response, _: dict = Depends(require_admin)):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}


@api.get("/auth/me", response_model=UserOut)
async def me(user: dict = Depends(require_admin)):
    return user


# ---------------- PUBLIC: Catalog ----------------
@api.get("/products", response_model=List[Product])
async def list_products(category: Optional[str] = None, q: Optional[str] = None):
    flt: dict = {"active": True}
    if category:
        flt["category"] = category
    if q:
        flt["name"] = {"$regex": q, "$options": "i"}
    docs = await db.products.find(flt, {"_id": 0}).sort("name", 1).to_list(500)
    return docs


@api.get("/dishes", response_model=List[Dish])
async def list_dishes(only_available: bool = False):
    flt = {"available": True} if only_available else {}
    docs = await db.dishes.find(flt, {"_id": 0}).sort("name", 1).to_list(500)
    return docs


# ---------------- PUBLIC: Orders ----------------
@api.post("/orders", response_model=Order)
async def create_order(payload: OrderIn):
    if not payload.items:
        raise HTTPException(status_code=400, detail="El pedido no puede estar vacío")

    # Validate dishes exist + available + recompute total from server prices
    items_validated: List[OrderItem] = []
    total = 0.0
    for it in payload.items:
        dish = await db.dishes.find_one({"id": it.dish_id}, {"_id": 0})
        if not dish:
            raise HTTPException(status_code=400, detail=f"Platillo no encontrado: {it.name}")
        if not dish.get("available", True):
            raise HTTPException(status_code=400, detail=f"Platillo no disponible: {dish['name']}")
        qty = max(1, int(it.qty))
        line = OrderItem(dish_id=dish["id"], name=dish["name"], price=float(dish["price"]), qty=qty)
        items_validated.append(line)
        total += line.price * qty

    points_earned = int(total)  # 1 point per peso
    order = Order(
        customer_name=payload.customer_name.strip(),
        customer_phone=payload.customer_phone.strip(),
        address=payload.address or "",
        notes=payload.notes or "",
        items=items_validated,
        total=round(total, 2),
        points_earned=points_earned,
        payment_method="efectivo",
    )
    doc = order.model_dump()
    await db.orders.insert_one(doc)

    # Ensure customer record exists (points credited only when admin marks "entregado")
    await _get_or_create_customer(order.customer_phone, order.customer_name)

    return _strip_id(doc)


@api.get("/orders/lookup", response_model=List[Order])
async def lookup_orders(phone: str):
    """Customer can look up their own orders by phone."""
    docs = await db.orders.find({"customer_phone": phone}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return docs


# ---------------- PUBLIC: Loyalty ----------------
@api.get("/loyalty/{phone}")
async def loyalty_lookup(phone: str):
    customer = await db.customers.find_one({"phone": phone}, {"_id": 0})
    if not customer:
        raise HTTPException(status_code=404, detail="No encontramos ese número. Realiza tu primer pedido para inscribirte.")
    history = await db.orders.find(
        {"customer_phone": phone, "status": {"$in": ["aceptado", "entregado"]}}, {"_id": 0}
    ).sort("created_at", -1).to_list(20)
    return {"customer": customer, "recent_orders": history}


# ---------------- PUBLIC: Raffles ----------------
@api.get("/raffles", response_model=List[Raffle])
async def list_raffles(only_active: bool = False):
    flt = {"status": "activa"} if only_active else {}
    docs = await db.raffles.find(flt, {"_id": 0}).sort("created_at", -1).to_list(100)
    return docs


@api.post("/raffles/{raffle_id}/enter")
async def enter_raffle(raffle_id: str, entry: RaffleEntry):
    raffle = await db.raffles.find_one({"id": raffle_id}, {"_id": 0})
    if not raffle:
        raise HTTPException(status_code=404, detail="Rifa no encontrada")
    if raffle["status"] != "activa":
        raise HTTPException(status_code=400, detail="Esta rifa ya no acepta participantes")
    ticket_no = f"L-{1000 + len(raffle.get('participants', [])) + 1}"
    new_entry = {"name": entry.name.strip(), "phone": entry.phone.strip(), "ticket": ticket_no, "at": _now()}
    await db.raffles.update_one({"id": raffle_id}, {"$push": {"participants": new_entry}})
    await _get_or_create_customer(entry.phone.strip(), entry.name.strip())
    return {"ok": True, "ticket": ticket_no}


# ---------------- ADMIN: Products ----------------
@api.post("/admin/products", response_model=Product)
async def admin_create_product(payload: ProductIn, _: dict = Depends(require_admin)):
    p = Product(**payload.model_dump())
    doc = p.model_dump()
    await db.products.insert_one(doc)
    return _strip_id(doc)


@api.get("/admin/products", response_model=List[Product])
async def admin_list_products(q: Optional[str] = None, _: dict = Depends(require_admin)):
    flt: dict = {}
    if q:
        flt["name"] = {"$regex": q, "$options": "i"}
    docs = await db.products.find(flt, {"_id": 0}).sort("name", 1).to_list(1000)
    return docs


@api.put("/admin/products/{pid}", response_model=Product)
async def admin_update_product(pid: str, payload: ProductIn, _: dict = Depends(require_admin)):
    upd = payload.model_dump()
    upd["updated_at"] = _now()
    res = await db.products.update_one({"id": pid}, {"$set": upd})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    doc = await db.products.find_one({"id": pid}, {"_id": 0})
    return doc


@api.delete("/admin/products/{pid}")
async def admin_delete_product(pid: str, _: dict = Depends(require_admin)):
    res = await db.products.delete_one({"id": pid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return {"ok": True}


# ---------------- ADMIN: Dishes ----------------
@api.post("/admin/dishes", response_model=Dish)
async def admin_create_dish(payload: DishIn, _: dict = Depends(require_admin)):
    d = Dish(**payload.model_dump())
    doc = d.model_dump()
    await db.dishes.insert_one(doc)
    return _strip_id(doc)


@api.get("/admin/dishes", response_model=List[Dish])
async def admin_list_dishes(_: dict = Depends(require_admin)):
    docs = await db.dishes.find({}, {"_id": 0}).sort("name", 1).to_list(500)
    return docs


@api.put("/admin/dishes/{did}", response_model=Dish)
async def admin_update_dish(did: str, payload: DishIn, _: dict = Depends(require_admin)):
    res = await db.dishes.update_one({"id": did}, {"$set": payload.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Platillo no encontrado")
    doc = await db.dishes.find_one({"id": did}, {"_id": 0})
    return doc


@api.patch("/admin/dishes/{did}/availability", response_model=Dish)
async def admin_toggle_dish(did: str, available: bool, _: dict = Depends(require_admin)):
    res = await db.dishes.update_one({"id": did}, {"$set": {"available": available}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Platillo no encontrado")
    doc = await db.dishes.find_one({"id": did}, {"_id": 0})
    return doc


@api.delete("/admin/dishes/{did}")
async def admin_delete_dish(did: str, _: dict = Depends(require_admin)):
    res = await db.dishes.delete_one({"id": did})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Platillo no encontrado")
    return {"ok": True}


# ---------------- ADMIN: Orders ----------------
@api.get("/admin/orders", response_model=List[Order])
async def admin_list_orders(status: Optional[str] = None, _: dict = Depends(require_admin)):
    flt = {"status": status} if status else {}
    docs = await db.orders.find(flt, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@api.patch("/admin/orders/{oid}/status", response_model=Order)
async def admin_update_order(oid: str, payload: OrderStatusUpdate, _: dict = Depends(require_admin)):
    order = await db.orders.find_one({"id": oid}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")

    upd = {"status": payload.status, "updated_at": _now()}
    if payload.status == "rechazado":
        upd["rejection_reason"] = payload.rejection_reason or ""

    await db.orders.update_one({"id": oid}, {"$set": upd})

    # Credit loyalty points only on "entregado"
    if payload.status == "entregado" and order.get("status") != "entregado":
        phone = order["customer_phone"]
        pts = int(order.get("points_earned") or 0)
        total = float(order.get("total") or 0)
        await db.customers.update_one(
            {"phone": phone},
            {"$inc": {"points": pts, "total_spent": total, "orders_count": 1}},
            upsert=True,
        )
        cust = await db.customers.find_one({"phone": phone}, {"_id": 0})
        if cust:
            await db.customers.update_one(
                {"phone": phone},
                {"$set": {"tier": _tier_from_points(int(cust.get("points") or 0))}},
            )

    doc = await db.orders.find_one({"id": oid}, {"_id": 0})
    return doc


@api.get("/admin/stats")
async def admin_stats(_: dict = Depends(require_admin)):
    pending = await db.orders.count_documents({"status": "pendiente"})
    accepted = await db.orders.count_documents({"status": "aceptado"})
    delivered_today_pipeline = [
        {"$match": {"status": "entregado"}},
        {"$group": {"_id": None, "total": {"$sum": "$total"}, "count": {"$sum": 1}}},
    ]
    agg = await db.orders.aggregate(delivered_today_pipeline).to_list(1)
    revenue = float(agg[0]["total"]) if agg else 0.0
    delivered = int(agg[0]["count"]) if agg else 0
    products = await db.products.count_documents({})
    customers = await db.customers.count_documents({})
    raffles = await db.raffles.count_documents({"status": "activa"})
    low_stock = await db.products.count_documents({"$expr": {"$lt": [{"$add": ["$stock.local1", "$stock.local2"]}, 5]}})
    return {
        "pending_orders": pending,
        "accepted_orders": accepted,
        "delivered_orders": delivered,
        "revenue_total": round(revenue, 2),
        "products_count": products,
        "customers_count": customers,
        "active_raffles": raffles,
        "low_stock": low_stock,
    }


# ---------------- ADMIN: Loyalty ----------------
@api.get("/admin/customers", response_model=List[Customer])
async def admin_list_customers(q: Optional[str] = None, _: dict = Depends(require_admin)):
    flt: dict = {}
    if q:
        flt["$or"] = [{"name": {"$regex": q, "$options": "i"}}, {"phone": {"$regex": q, "$options": "i"}}]
    docs = await db.customers.find(flt, {"_id": 0}).sort("points", -1).to_list(500)
    return docs


@api.post("/admin/loyalty/adjust")
async def admin_adjust_points(payload: LoyaltyAdjust, _: dict = Depends(require_admin)):
    cust = await db.customers.find_one({"phone": payload.phone}, {"_id": 0})
    if not cust:
        raise HTTPException(status_code=404, detail="Cliente no encontrado")
    new_points = max(0, int(cust.get("points") or 0) + int(payload.delta_points))
    await db.customers.update_one(
        {"phone": payload.phone},
        {"$set": {"points": new_points, "tier": _tier_from_points(new_points)}},
    )
    doc = await db.customers.find_one({"phone": payload.phone}, {"_id": 0})
    return doc


# ---------------- ADMIN: Raffles ----------------
@api.post("/admin/raffles", response_model=Raffle)
async def admin_create_raffle(payload: RaffleIn, _: dict = Depends(require_admin)):
    r = Raffle(**payload.model_dump())
    doc = r.model_dump()
    await db.raffles.insert_one(doc)
    return _strip_id(doc)


@api.get("/admin/raffles", response_model=List[Raffle])
async def admin_list_raffles(_: dict = Depends(require_admin)):
    docs = await db.raffles.find({}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs


@api.put("/admin/raffles/{rid}", response_model=Raffle)
async def admin_update_raffle(rid: str, payload: RaffleIn, _: dict = Depends(require_admin)):
    res = await db.raffles.update_one({"id": rid}, {"$set": payload.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Rifa no encontrada")
    doc = await db.raffles.find_one({"id": rid}, {"_id": 0})
    return doc


@api.delete("/admin/raffles/{rid}")
async def admin_delete_raffle(rid: str, _: dict = Depends(require_admin)):
    res = await db.raffles.delete_one({"id": rid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Rifa no encontrada")
    return {"ok": True}


@api.post("/admin/raffles/{rid}/draw")
async def admin_draw_raffle(rid: str, _: dict = Depends(require_admin)):
    raffle = await db.raffles.find_one({"id": rid}, {"_id": 0})
    if not raffle:
        raise HTTPException(status_code=404, detail="Rifa no encontrada")
    participants = raffle.get("participants") or []
    if not participants:
        raise HTTPException(status_code=400, detail="No hay participantes para sortear")
    winner = random.choice(participants)
    await db.raffles.update_one(
        {"id": rid},
        {"$set": {"winner": winner, "status": "finalizada"}},
    )
    doc = await db.raffles.find_one({"id": rid}, {"_id": 0})
    return doc


# ---------------- Health ----------------
@api.get("/")
async def root():
    return {"app": "Novedades Leonel", "ok": True}


# ---------------- Mount ----------------
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.products.create_index("name")
    await db.dishes.create_index("name")
    await db.customers.create_index("phone", unique=True)
    await db.orders.create_index("customer_phone")
    await seed_admin(db)
    await seed_demo(db)
    logger.info("Novedades Leonel API ready")


@app.on_event("shutdown")
async def on_shutdown():
    client.close()
