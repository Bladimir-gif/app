"""Pydantic models for Novedades Leonel."""
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Literal
from datetime import datetime, timezone
import uuid


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


# ---------------- Auth ----------------
class LoginIn(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    role: str


# ---------------- Products (Inventory) ----------------
class ProductStock(BaseModel):
    local1: int = 0
    local2: int = 0


class ProductIn(BaseModel):
    name: str
    category: Literal["ropa", "electronica", "juguetes"]
    price: float
    description: Optional[str] = ""
    image_url: Optional[str] = ""
    stock: ProductStock = Field(default_factory=ProductStock)
    active: bool = True


class Product(ProductIn):
    id: str = Field(default_factory=_uuid)
    created_at: str = Field(default_factory=_now)
    updated_at: str = Field(default_factory=_now)


# ---------------- Dinner Menu ----------------
class DishIn(BaseModel):
    name: str
    description: Optional[str] = ""
    price: float
    image_url: Optional[str] = ""
    available: bool = True
    category: Optional[str] = "Cena"


class Dish(DishIn):
    id: str = Field(default_factory=_uuid)
    created_at: str = Field(default_factory=_now)


# ---------------- Orders (Dinners) ----------------
class OrderItem(BaseModel):
    dish_id: str
    name: str
    price: float
    qty: int


class OrderIn(BaseModel):
    customer_name: str
    customer_phone: str
    address: Optional[str] = ""
    notes: Optional[str] = ""
    items: List[OrderItem]
    payment_method: Literal["efectivo"] = "efectivo"


class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    customer_name: str
    customer_phone: str
    address: Optional[str] = ""
    notes: Optional[str] = ""
    items: List[OrderItem]
    total: float
    status: Literal["pendiente", "aceptado", "rechazado", "entregado"] = "pendiente"
    rejection_reason: Optional[str] = ""
    payment_method: str = "efectivo"
    points_earned: int = 0
    created_at: str = Field(default_factory=_now)
    updated_at: str = Field(default_factory=_now)


class OrderStatusUpdate(BaseModel):
    status: Literal["aceptado", "rechazado", "entregado"]
    rejection_reason: Optional[str] = ""


# ---------------- Customers / Loyalty ----------------
class Customer(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    phone: str
    name: str = ""
    points: int = 0
    total_spent: float = 0.0
    orders_count: int = 0
    tier: Literal["bronce", "plata", "oro"] = "bronce"
    created_at: str = Field(default_factory=_now)


class LoyaltyAdjust(BaseModel):
    phone: str
    delta_points: int
    reason: Optional[str] = ""


# ---------------- Raffles ----------------
class RaffleIn(BaseModel):
    title: str
    description: Optional[str] = ""
    prize: str
    image_url: Optional[str] = ""
    draw_date: Optional[str] = ""  # ISO date
    ticket_price: float = 0.0
    status: Literal["activa", "cerrada", "finalizada"] = "activa"


class Raffle(RaffleIn):
    id: str = Field(default_factory=_uuid)
    participants: List[dict] = Field(default_factory=list)  # {name, phone, ticket}
    winner: Optional[dict] = None
    created_at: str = Field(default_factory=_now)


class RaffleEntry(BaseModel):
    name: str
    phone: str
