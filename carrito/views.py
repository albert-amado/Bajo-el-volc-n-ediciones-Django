from django.http import JsonResponse
from django.shortcuts import render
from django.views.decorators.http import require_POST
from catalogo.models import Libro


def _construir_payload_carrito(carrito_sesion):
    """Serializa el estado actual del carrito desde sesión sin queries extra."""
    items = []
    count = 0
    subtotal = 0

    for libro_id_str, valor in carrito_sesion.items():
        if isinstance(valor, dict):
            cantidad = int(valor.get("cantidad", 0))
            precio = int(valor.get("precio", 0))
            if cantidad <= 0:
                continue
            items.append({
                "id": int(valor.get("id", libro_id_str)),
                "titulo": valor.get("titulo", ""),
                "precio": precio,
                "cantidad": cantidad,
                "imagen": valor.get("imagen", ""),
            })
            count += cantidad
            subtotal += precio * cantidad
        else:
            try:
                cantidad = int(valor)
            except (TypeError, ValueError):
                continue
            if cantidad > 0:
                count += cantidad

    return {
        "count": count,
        "total_items": count,
        "subtotal": subtotal,
        "items": items,
    }


def _obtener_url_imagen(libro):
    if not libro.imagen:
        return ""
    try:
        return libro.imagen.url
    except ValueError:
        return ""


@require_POST
def agregar_al_carrito(request):
    """Agrega un libro a la sesión del carrito con consulta mínima a BD."""
    libro_id = request.POST.get("libro_id")
    if not libro_id:
        return JsonResponse({"ok": False, "error": "libro_id requerido"}, status=400)

    try:
        libro = Libro.objects.only("id", "titulo", "precio", "imagen").get(pk=libro_id)
    except (Libro.DoesNotExist, ValueError, TypeError):
        return JsonResponse({"ok": False, "error": "Libro no encontrado"}, status=404)

    carrito = request.session.get("carrito", {})
    if not isinstance(carrito, dict):
        carrito = {}

    libro_id_str = str(libro.id)
    existente = carrito.get(libro_id_str)

    if isinstance(existente, dict):
        cantidad_previa = int(existente.get("cantidad", 0))
    elif isinstance(existente, int):
        cantidad_previa = existente
    else:
        cantidad_previa = 0

    nueva_cantidad = cantidad_previa + 1
    carrito[libro_id_str] = {
        "id": libro.id,
        "titulo": libro.titulo,
        "precio": libro.precio,
        "imagen": _obtener_url_imagen(libro),
        "cantidad": nueva_cantidad,
    }

    request.session["carrito"] = carrito
    request.session.modified = True

    payload = _construir_payload_carrito(carrito)
    return JsonResponse({
        "ok": True,
        "libro_id": libro.id,
        "titulo": libro.titulo,
        "cantidad": nueva_cantidad,
        **payload,
    })


def ver_carrito(request):
    """Muestra el contenido del carrito guardado en sesión."""
    carrito_sesion = request.session.get("carrito", {})
    if not isinstance(carrito_sesion, dict):
        carrito_sesion = {}

    items = []
    total_valor = 0
    total_libros = 0

    if carrito_sesion:
        claves_validas = []
        for k in carrito_sesion.keys():
            try:
                claves_validas.append(int(k))
            except (TypeError, ValueError):
                continue

        libros = Libro.objects.only("id", "titulo", "precio", "imagen").in_bulk(claves_validas)
        for libro_id_str, valor in carrito_sesion.items():
            try:
                libro_pk = int(libro_id_str)
            except (TypeError, ValueError):
                continue
            libro = libros.get(libro_pk)
            if not libro:
                continue

            if isinstance(valor, dict):
                cantidad = int(valor.get("cantidad", 0))
            else:
                try:
                    cantidad = int(valor)
                except (TypeError, ValueError):
                    continue

            if cantidad <= 0:
                continue

            subtotal = libro.precio * cantidad
            items.append({
                "libro": libro,
                "cantidad": cantidad,
                "subtotal": subtotal,
            })
            total_valor += subtotal
            total_libros += cantidad

    context = {
        "items": items,
        "items_json": [
            {
                "id": i["libro"].id,
                "titulo": i["libro"].titulo,
                "cantidad": i["cantidad"],
                "precio": i["libro"].precio,
            }
            for i in items
        ],
        "total_valor": total_valor,
        "total_libros": total_libros,
    }
    return render(request, "carrito/carrito.html", context)


@require_POST
def eliminar_del_carrito(request):
    """Elimina un libro del carrito en sesión y devuelve el estado actualizado."""
    libro_id = request.POST.get("libro_id")
    if not libro_id:
        return JsonResponse({"ok": False, "error": "libro_id requerido"}, status=400)

    carrito = request.session.get("carrito", {})
    if not isinstance(carrito, dict):
        carrito = {}

    carrito.pop(str(libro_id), None)
    request.session["carrito"] = carrito
    request.session.modified = True

    payload = _construir_payload_carrito(carrito)
    return JsonResponse({"ok": True, **payload})


@require_POST
def vaciar_carrito(request):
    request.session["carrito"] = {}
    request.session.modified = True
    return JsonResponse({
        "ok": True,
        "count": 0,
        "total_items": 0,
        "subtotal": 0,
        "items": [],
    })
