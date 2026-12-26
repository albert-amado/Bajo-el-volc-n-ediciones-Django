def _extraer_estado_carrito(carrito_sesion):
    """Construye count, subtotal e items desde sesión sin consultar la BD."""
    items = []
    count = 0
    subtotal = 0

    if not isinstance(carrito_sesion, dict):
        return 0, 0, []

    for libro_id_str, valor in carrito_sesion.items():
        if isinstance(valor, dict):
            try:
                cantidad = int(valor.get("cantidad", 0))
                precio = int(valor.get("precio", 0))
            except (TypeError, ValueError):
                continue
            if cantidad <= 0:
                continue
            item = {
                "id": valor.get("id", libro_id_str),
                "titulo": valor.get("titulo", ""),
                "precio": precio,
                "cantidad": cantidad,
                "imagen": valor.get("imagen", ""),
            }
            items.append(item)
            count += cantidad
            subtotal += precio * cantidad
        else:
            # Compatibilidad con sesiones previas que solo guardaban cantidad entera
            try:
                cantidad = int(valor)
            except (TypeError, ValueError):
                continue
            if cantidad > 0:
                count += cantidad

    return count, subtotal, items


def carrito_context(request):
    """Expone el estado del carrito en todos los templates leyendo solo sesión."""
    carrito_sesion = request.session.get("carrito", {})
    count, subtotal, items = _extraer_estado_carrito(carrito_sesion)
    return {
        "carrito_count": count,
        "carrito_subtotal": subtotal,
        "carrito_items": items,
    }
