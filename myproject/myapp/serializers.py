from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Category, MenuItem, Order, OrderItem, UserProfile

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=UserProfile.ROLE_CHOICES, default='customer')
    assigned_manager = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.none(),
        required=False,
        allow_null=True
    )

    class Meta:
        model = User
        fields = ('id', 'username', 'password', 'email', 'role', 'assigned_manager', 'is_active')
        read_only_fields = ('is_active',)

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['assigned_manager'].queryset = User.objects.filter(profile__role='manager')

    def to_representation(self, instance):
        data = super().to_representation(instance)
        profile = getattr(instance, 'profile', None)
        if profile:
            data['role'] = profile.role
            data['assigned_manager'] = profile.assigned_manager_id
        else:
            data['role'] = 'customer'
            data['assigned_manager'] = None
        return data

    def create(self, validated_data):
        role = validated_data.pop('role', 'customer')
        assigned_manager = validated_data.pop('assigned_manager', None)
        password = validated_data.pop('password')
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=password
        )
        user.is_staff = role == 'admin'
        user.save()
        profile = getattr(user, 'profile', None)
        if profile is None:
            profile = UserProfile.objects.create(user=user)
        profile.role = role
        profile.assigned_manager = assigned_manager
        profile.save()
        return user

class MenuItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = MenuItem
        fields = ['id', 'name', 'description', 'price', 'image', 'category', 'category_name', 'is_available', 'created_at']

class CategorySerializer(serializers.ModelSerializer):
    items = MenuItemSerializer(many=True, read_only=True)

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'image', 'items']

class OrderItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source='menu_item.name', read_only=True)
    subtotal = serializers.ReadOnlyField()

    class Meta:
        model = OrderItem
        fields = ['id', 'menu_item', 'item_name', 'quantity', 'subtotal']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    total = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ['id', 'table_number', 'status', 'created_at', 'note', 'items', 'total']

    def get_total(self, obj):
        return sum(item.subtotal for item in obj.items.all())

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        order = Order.objects.create(**validated_data)
        for item_data in items_data:
            OrderItem.objects.create(order=order, **item_data)
        return order
