"""Supabase Storage helper – degrades gracefully when not configured."""
import os
import io
import time
from typing import Optional, Tuple
from fastapi import UploadFile, HTTPException

ALLOWED_TYPES = {"image/jpeg", "image/png", "image/webp", "image/jpg"}
MAX_BYTES = 5 * 1024 * 1024  # 5MB

_client = None


def _get_client():
    global _client
    if _client is not None:
        return _client
    url = os.environ.get("SUPABASE_URL", "").strip()
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if not url or not key:
        return None
    try:
        from supabase import create_client
        _client = create_client(url, key)
        return _client
    except Exception:
        return None


def is_configured() -> bool:
    return _get_client() is not None


async def upload_image(file: UploadFile, folder: str = "uploads") -> str:
    """Validates + uploads to Supabase Storage. Returns public URL."""
    client = _get_client()
    if client is None:
        raise HTTPException(
            status_code=503,
            detail="Carga de imágenes no configurada. Pídele al administrador que configure SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en el servidor.",
        )

    if not file.filename:
        raise HTTPException(status_code=400, detail="Falta el nombre del archivo")

    ctype = (file.content_type or "").lower()
    if ctype not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"Tipo no permitido ({ctype}). Usa JPG, PNG o WebP.")

    content = await file.read()
    if len(content) == 0:
        raise HTTPException(status_code=400, detail="Archivo vacío")
    if len(content) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="La imagen no puede pesar más de 5MB")

    # Sanitize filename
    safe = "".join(c for c in file.filename if c.isalnum() or c in "._-")
    path = f"{folder}/{int(time.time() * 1000)}_{safe}"

    bucket = os.environ.get("SUPABASE_BUCKET", "novedades-leonel")
    try:
        client.storage.from_(bucket).upload(
            path=path,
            file=content,
            file_options={"content-type": ctype, "upsert": "false"},
        )
        public = client.storage.from_(bucket).get_public_url(path)
        return public.rstrip("?") if isinstance(public, str) else str(public)
    except Exception as e:
        msg = str(e)
        if "Bucket not found" in msg or "not found" in msg.lower():
            raise HTTPException(
                status_code=500,
                detail=f"El bucket '{bucket}' no existe en Supabase. Créalo (público) y reintenta.",
            )
        raise HTTPException(status_code=500, detail=f"Error al subir la imagen: {msg[:200]}")
