import random
from django.core.management.base import BaseCommand
from myapp.models import Category, MenuItem, Order, OrderItem

class Command(BaseCommand):
    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding database...')

        OrderItem.objects.all().delete()
        Order.objects.all().delete()
        MenuItem.objects.all().delete()
        Category.objects.all().delete()

        hot = Category.objects.create(name='Hot Drinks', slug='hot-drinks')
        cold = Category.objects.create(name='Cold Drinks', slug='cold-drinks')
        food = Category.objects.create(name='Food', slug='food')

        self.stdout.write('Created 3 categories.')

        items = [
            MenuItem(name='Espresso', description='Strong black coffee', price=250.00, category=hot),
            MenuItem(name='Cappuccino', description='Espresso with steamed milk foam', price=350.00, category=hot),
            MenuItem(name='Latte', description='Espresso with lots of milk', price=375.00, category=hot),
            MenuItem(name='Iced Coffee', description='Cold brew over ice', price=400.00, category=cold),
            MenuItem(name='Mango Smoothie', description='Fresh mango blended with yogurt', price=450.00, category=cold),
            MenuItem(name='Lemonade', description='Freshly squeezed lemonade', price=300.00, category=cold),
            MenuItem(name='Cheese Sandwich', description='Grilled cheese on sourdough', price=550.00, category=food),
            MenuItem(name='Chocolate Muffin', description='Warm chocolate chip muffin', price=325.00, category=food),
        ]
        MenuItem.objects.bulk_create(items)
        all_items = list(MenuItem.objects.all())

        self.stdout.write('Created 8 menu items.')

        for i in range(1, 11):
            order = Order.objects.create(
                table_number=random.randint(1, 10),
                status='completed',
                note='Sample order'
            )
            selected = random.sample(all_items, random.randint(1, 4))
            for item in selected:
                OrderItem.objects.create(
                    order=order,
                    menu_item=item,
                    quantity=random.randint(1, 3)
                )

        self.stdout.write('Created 10 sample orders.')
        self.stdout.write(self.style.SUCCESS('Done! Database seeded successfully.'))
