# views.py
from django.db.models import Exists, OuterRef
from django.shortcuts import render
from django.utils.cache import patch_vary_headers
from catalogo.models import Libro, Autor
from noticias.models import Noticia, MultimediaGaleria
from home.models import SlideHero, BannerCarrusel, PremiosCarrusel

def index(request):
    categoria = request.GET.get('categoria', 'todos')
    generos = dict(Libro.Genero.choices)
    etiquetas = dict(Libro.Etiqueta.choices)

    queryset = Libro.objects.select_related('autor')
    if categoria in generos:
        libros = queryset.filter(genero=categoria)
    elif categoria in etiquetas:
        libros = queryset.filter(etiqueta=categoria)
    else:
        libros = queryset.all()
        categoria = 'todos'

    es_parcial = (
        request.headers.get('X-Requested-With') == 'XMLHttpRequest'
        or request.GET.get('partial') == '1'
    )
    if es_parcial:
        response = render(
            request,
            "catalogo/includes/libros_grid_items.html",
            {
                "libros": libros,
                "categoria_actual": categoria,
            },
        )
        patch_vary_headers(response, ("X-Requested-With",))
        return response

    context = {
        "page_title": "Bajo el Volcán Editorial Literaria",
        "description": "Editorial literaria independiente...",
        "libros": libros,
        "categoria_actual": categoria,
        "noticias": (
            Noticia.objects.annotate(
                tiene_galeria=Exists(
                    MultimediaGaleria.objects.filter(album__noticia=OuterRef("pk"))
                )
            )
            .order_by("-fecha")[:4]
        ),
        "autores": Autor.objects.all()[:6],
        "banners": BannerCarrusel.objects.filter(activo=True),
        "slides": SlideHero.objects.filter(activo=True).order_by('orden'),
        "premios": PremiosCarrusel.objects.filter(activo=True),
    }
    response = render(request, "home/index.html", context)
    patch_vary_headers(response, ("X-Requested-With",))
    return response