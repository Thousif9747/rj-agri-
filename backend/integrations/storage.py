from django.core.files.storage import FileSystemStorage


def get_storage():
    return FileSystemStorage()
