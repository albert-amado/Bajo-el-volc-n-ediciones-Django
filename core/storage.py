from django.conf import settings
from django.core.files.storage import FileSystemStorage


def get_raw_storage():
    """Retorna RawMediaCloudinaryStorage si Cloudinary está configurado; si no, FileSystemStorage local."""
    if getattr(settings, "CLOUDINARY_CLOUD_NAME", ""):
        from cloudinary_storage.storage import RawMediaCloudinaryStorage

        return RawMediaCloudinaryStorage()
    return FileSystemStorage()
