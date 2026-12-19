"""Seed admin + demo catalog."""
import os
from datetime import datetime, timezone
from auth_utils import hash_password, verify_password


async def seed_admin(db):
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@novedadesleonel.com")
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if existing is None:
        await db.users.insert_one({
            "id": "admin-novedades-leonel",
            "email": admin_email,
            "name": "Administrador Leonel",
            "role": "admin",
            "password_hash": hash_password(admin_password),
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
    elif not verify_password(admin_password, existing["password_hash"]):
        await db.users.update_one(
            {"email": admin_email},
            {"$set": {"password_hash": hash_password(admin_password)}},
        )


async def seed_demo(db):
    """Seed sample dishes, products and a raffle if collections empty."""
    if await db.dishes.count_documents({}) == 0:
        dishes = [
            {"id": "d1", "name": "Cena de Pollo Asado", "description": "Medio pollo asado al carbón con arroz, frijoles y tortillas",
             "price": 120.0, "image_url": "https://images.unsplash.com/photo-1680211977755-ca9665d40d51?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
             "available": True, "category": "Cena", "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": "d2", "name": "Tacos al Pastor (Orden de 5)", "description": "Cinco tacos al pastor con piña, cebolla y cilantro",
             "price": 85.0, "image_url": "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=900&q=80",
             "available": True, "category": "Cena", "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": "d3", "name": "Torta Cubana Especial", "description": "Torta cubana con milanesa, jamón, queso, salchicha y aguacate",
             "price": 95.0, "image_url": "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900&q=80",
             "available": True, "category": "Cena", "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": "d4", "name": "Hamburguesa Clásica con Papas", "description": "Hamburguesa de res con queso, lechuga, tomate y papas a la francesa",
             "price": 110.0, "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&q=80",
             "available": True, "category": "Cena", "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": "d5", "name": "Quesadillas de Queso (3 pzas)", "description": "Tres quesadillas hechas a mano con queso oaxaca",
             "price": 65.0, "image_url": "https://images.unsplash.com/photo-1618040996337-11ec5cba93ee?w=900&q=80",
             "available": True, "category": "Cena", "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": "d6", "name": "Agua de Jamaica 1L", "description": "Agua fresca de jamaica natural endulzada",
             "price": 25.0, "image_url": "https://images.unsplash.com/photo-1497534446932-c925b458314e?w=900&q=80",
             "available": True, "category": "Bebida", "created_at": datetime.now(timezone.utc).isoformat()},
        ]
        await db.dishes.insert_many(dishes)

    if await db.products.count_documents({}) == 0:
        products = [
            {"id": "p1", "name": "Playera de Algodón Unisex", "category": "ropa", "price": 199.0,
             "description": "Playera 100% algodón, varios colores y tallas",
             "image_url": "https://images.unsplash.com/photo-1761682719858-5046d0cbbaae?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
             "stock": {"local1": 20, "local2": 12}, "active": True,
             "created_at": datetime.now(timezone.utc).isoformat(), "updated_at": datetime.now(timezone.utc).isoformat()},
            {"id": "p2", "name": "Sudadera con Capucha", "category": "ropa", "price": 449.0,
             "description": "Sudadera con capucha cómoda y abrigadora",
             "image_url": "https://images.unsplash.com/photo-1769107805511-0bb7075fca27?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
             "stock": {"local1": 8, "local2": 5}, "active": True,
             "created_at": datetime.now(timezone.utc).isoformat(), "updated_at": datetime.now(timezone.utc).isoformat()},
            {"id": "p3", "name": "Audífonos Bluetooth", "category": "electronica", "price": 599.0,
             "description": "Audífonos inalámbricos con micrófono integrado",
             "image_url": "https://images.pexels.com/photos/5948341/pexels-photo-5948341.jpeg?auto=compress&cs=tinysrgb&w=900",
             "stock": {"local1": 14, "local2": 7}, "active": True,
             "created_at": datetime.now(timezone.utc).isoformat(), "updated_at": datetime.now(timezone.utc).isoformat()},
            {"id": "p4", "name": "Cargador Tipo C 20W", "category": "electronica", "price": 249.0,
             "description": "Cargador rápido USB-C compatible con todos los smartphones",
             "image_url": "https://images.unsplash.com/photo-1740803292349-c7e53f7125b2?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
             "stock": {"local1": 25, "local2": 30}, "active": True,
             "created_at": datetime.now(timezone.utc).isoformat(), "updated_at": datetime.now(timezone.utc).isoformat()},
            {"id": "p5", "name": "Set de Bloques Didácticos", "category": "juguetes", "price": 329.0,
             "description": "Set de 100 bloques de construcción para niños 3+",
             "image_url": "https://images.unsplash.com/photo-1553158399-3796bdbc82fd?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
             "stock": {"local1": 11, "local2": 9}, "active": True,
             "created_at": datetime.now(timezone.utc).isoformat(), "updated_at": datetime.now(timezone.utc).isoformat()},
            {"id": "p6", "name": "Muñeca de Trapo Artesanal", "category": "juguetes", "price": 159.0,
             "description": "Muñeca tradicional hecha a mano",
             "image_url": "https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=900&q=80",
             "stock": {"local1": 6, "local2": 4}, "active": True,
             "created_at": datetime.now(timezone.utc).isoformat(), "updated_at": datetime.now(timezone.utc).isoformat()},
        ]
        await db.products.insert_many(products)

    if await db.raffles.count_documents({}) == 0:
        await db.raffles.insert_one({
            "id": "r1",
            "title": "Gran Rifa de Aniversario",
            "description": "Por nuestros 5 años contigo, participa con cada compra mayor a $200.",
            "prize": "Bicicleta + Despensa de $1,500",
            "image_url": "https://images.unsplash.com/photo-1764385827316-c903082e0d1b?crop=entropy&cs=srgb&fm=jpg&w=900&q=80",
            "draw_date": "",
            "ticket_price": 50.0,
            "status": "activa",
            "participants": [],
            "winner": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
