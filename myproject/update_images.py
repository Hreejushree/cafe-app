import os
import django
from urllib.request import urlretrieve
from django.core.files import File

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'myproject.settings')
django.setup()

from myapp.models import Category, MenuItem

def add_images():
    print("Downloading category images...")
    cats = {
        'Hot Drinks': 'coffee,hot',
        'Cold Drinks': 'drink,cold',
        'Food': 'food,sandwich'
    }
    for cat in Category.objects.all():
        keyword = cats.get(cat.name, 'food')
        url = f"https://loremflickr.com/400/300/{keyword}"
        tmp_path, _ = urlretrieve(url)
        with open(tmp_path, 'rb') as f:
            cat.image.save(f"{cat.slug}.jpg", File(f), save=True)
        os.remove(tmp_path)
        print(f"Updated {cat.name}")

    print("Downloading menu item images...")
    for item in MenuItem.objects.all():
        keyword = item.name.lower().replace(' ', ',')
        url = f"https://loremflickr.com/400/300/{keyword}"
        tmp_path, _ = urlretrieve(url)
        with open(tmp_path, 'rb') as f:
            item.image.save(f"{item.name.replace(' ', '_')}.jpg", File(f), save=True)
        os.remove(tmp_path)
        print(f"Updated {item.name}")

if __name__ == '__main__':
    add_images()
    print("Done!")
