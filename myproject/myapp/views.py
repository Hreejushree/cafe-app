import io
import qrcode
import random
import string

from datetime import timedelta

from django.conf import settings

from django.core.mail import send_mail
from django.db.models import Count
from django.http import HttpResponse
from django.utils import timezone
from accounts.models import CustomUser
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny, BasePermission
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import generics

from .models import Category, MenuItem, Order, OrderItem, OTPCode
from .serializers import CategorySerializer, MenuItemSerializer, OrderSerializer, UserSerializer
from django.contrib.auth.models import User

class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        role = get_user_role(user)
        return Response({
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'is_staff': role == 'admin',
            'role': role,
            'assigned_manager': getattr(getattr(user, 'profile', None), 'assigned_manager_id', None),
        })


def get_user_role(user):
    profile = getattr(user, 'profile', None)
    return profile.role if profile is not None else 'customer'


class IsAdminUser(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and get_user_role(request.user) == 'admin')


class IsManagerUser(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and get_user_role(request.user) == 'manager')


class IsAdminOrManagerUser(BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and get_user_role(request.user) in ['admin', 'manager'])


def generate_otp_code(length=6):
    return ''.join(random.choices(string.digits, k=length))


def send_otp_email(user, code, purpose='password_reset'):
    if not user.email:
        return
    subject = 'Your OTP code'
    purpose_text = {
        'password_reset': 'Use this OTP to reset your password:',
        'register': 'Use this OTP to verify your account:',
        'login': 'Use this OTP to sign in:',
    }.get(purpose, 'Use this OTP:')
    message = f"{purpose_text} {code}\n\nThis code expires in 10 minutes."
    send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [user.email], fail_silently=False)


class OTPRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        email = request.data.get('email')
        purpose = request.data.get('purpose', 'password_reset')

        if not username or not email:
            return Response({'error': 'Username and email are required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = CustomUser.objects.get(username=username, email=email)
        except CustomUser.DoesNotExist:
            return Response({'error': 'No account found with those details.'}, status=status.HTTP_404_NOT_FOUND)

        otp = OTPCode.create_otp(user, purpose=purpose)
        try:
            send_otp_email(user, otp.code, purpose)
        except Exception:
            otp.delete()
            return Response({'error': 'Unable to send OTP email. Please check your mail settings.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({'message': 'OTP sent successfully.'}, status=status.HTTP_200_OK)


class OTPVerifyView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        code = request.data.get('code')
        purpose = request.data.get('purpose', 'password_reset')

        if not username or not code:
            return Response({'error': 'Username and OTP code are required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = CustomUser.objects.get(username=username)
        except CustomUser.DoesNotExist:
            return Response({'error': 'No account found with that username.'}, status=status.HTTP_404_NOT_FOUND)

        otp = OTPCode.objects.filter(
            user=user,
            code=code,
            purpose=purpose,
            is_used=False,
            expires_at__gte=timezone.now()
        ).order_by('-created_at').first()

        if not otp:
            return Response({'error': 'Invalid or expired OTP.'}, status=status.HTTP_400_BAD_REQUEST)

        otp.mark_used()
        return Response({'message': 'OTP verified successfully.'}, status=status.HTTP_200_OK)


from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError

class ForgotPasswordView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        username = request.data.get('username')
        email = request.data.get('email')
        new_password = request.data.get('new_password')

        if not username or not new_password:
            return Response({'error': 'Username and new password are required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = CustomUser.objects.get(username=username, email=email)
        except CustomUser.DoesNotExist:
            return Response({'error': 'No account found with those details.'}, status=status.HTTP_404_NOT_FOUND)

        otp_code = request.data.get('otp')
        if not otp_code:
            return Response({'error': 'OTP code is required.'}, status=status.HTTP_400_BAD_REQUEST)

        otp = OTPCode.objects.filter(
            user=user,
            code=otp_code,
            purpose='password_reset',
            is_used=False,
            expires_at__gte=timezone.now()
        ).order_by('-created_at').first()

        if not otp:
            return Response({'error': 'Invalid or expired OTP.'}, status=status.HTTP_400_BAD_REQUEST)

        otp.mark_used()

        try:
            validate_password(new_password, user)
        except ValidationError as e:
            return Response({'error': e.messages[0]}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()
        return Response({'message': 'Password updated successfully.'}, status=status.HTTP_200_OK)

class RegisterView(generics.CreateAPIView):
    queryset = CustomUser.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = UserSerializer

    def create(self, request, *args, **kwargs):
        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')
        otp_code = request.data.get('otp')

        if not username or not email or not password:
            return Response({'error': 'Username, email, and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

        if otp_code:
            try:
                user = CustomUser.objects.get(username=username, email=email)
            except CustomUser.DoesNotExist:
                return Response({'error': 'No pending signup found.'}, status=status.HTTP_404_NOT_FOUND)

            if user.is_active:
                return Response({'error': 'Account already active. Please log in.'}, status=status.HTTP_400_BAD_REQUEST)

            otp = OTPCode.objects.filter(
                user=user,
                code=otp_code,
                purpose='register',
                is_used=False,
                expires_at__gte=timezone.now()
            ).order_by('-created_at').first()

        if not otp:
            return Response({'error': 'Invalid or expired OTP.'}, status=status.HTTP_400_BAD_REQUEST)

            otp.mark_used()
            user.is_active = True
            user.set_password(password)
            user.save()
            return Response({'message': 'Account verified and activated successfully.'}, status=status.HTTP_200_OK)

        existing_user = CustomUser.objects.filter(username=username).first()
        if existing_user:
            if existing_user.email != email:
                return Response({'error': 'Username already exists.'}, status=status.HTTP_400_BAD_REQUEST)
            if existing_user.is_active:
                return Response({'error': 'Username already exists.'}, status=status.HTTP_400_BAD_REQUEST)
            user = existing_user
            if password:
                user.set_password(password)
                user.save()
        else:
            if CustomUser.objects.filter(email=email).exists():
                return Response({'error': 'Email already exists.'}, status=status.HTTP_400_BAD_REQUEST)
            serializer = self.get_serializer(data={**request.data, 'role': 'customer'})
            serializer.is_valid(raise_exception=True)
            user = serializer.save()
            user.is_active = False
            user.save()

        otp = OTPCode.create_otp(user, purpose='register')
        try:
            send_otp_email(user, otp.code, purpose='register')
        except Exception:
            otp.delete()
            if not existing_user:
                user.delete()
            return Response({'error': 'Unable to send OTP email. Please check your mail settings.'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({'message': 'OTP sent to your email. Enter it to activate your account.'}, status=status.HTTP_201_CREATED)

class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

class MenuItemViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = MenuItem.objects.filter(is_available=True)
    serializer_class = MenuItemSerializer
    permission_classes = [AllowAny]

class AdminMenuItemViewSet(viewsets.ModelViewSet):
    queryset = MenuItem.objects.all()
    serializer_class = MenuItemSerializer
    permission_classes = [IsAuthenticated, IsAdminOrManagerUser]

class AdminCategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated, IsAdminOrManagerUser]

class AdminUserViewSet(viewsets.ModelViewSet):
    queryset = CustomUser.objects.all().select_related('profile')
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated(), IsAdminOrManagerUser()]
        return [IsAuthenticated(), IsAdminUser()]

class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [AllowAny]

    def get_permissions(self):
        if self.action in ['create', 'retrieve']:
            return [AllowAny()]
        if self.action == 'update_status':
            return [IsAuthenticated(), IsAdminOrManagerUser()]
        return [IsAuthenticated(), IsAdminOrManagerUser()]

    @action(detail=True, methods=['patch'], url_path='status', permission_classes=[IsAuthenticated, IsAdminOrManagerUser])
    def update_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get('status')
        valid = [s[0] for s in Order.STATUS_CHOICES]
        if new_status not in valid:
            return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)
        order.status = new_status
        order.save()
        return Response(OrderSerializer(order).data)

class PopularItemsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        top_items = (
            MenuItem.objects
            .annotate(order_count=Count('orderitem'))
            .order_by('-order_count')[:5]
        )
        serializer = MenuItemSerializer(top_items, many=True, context={'request': request})
        return Response(serializer.data)

class RecommendationView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, item_id):
        orders_with_item = Order.objects.filter(items__menu_item_id=item_id)
        recommended = (
            OrderItem.objects
            .filter(order__in=orders_with_item)
            .exclude(menu_item_id=item_id)
            .values('menu_item')
            .annotate(co_count=Count('id'))
            .order_by('-co_count')[:4]
        )

        item_ids = [r['menu_item'] for r in recommended]
        items = MenuItem.objects.filter(id__in=item_ids)
        serializer = MenuItemSerializer(items, many=True, context={'request': request})
        return Response(serializer.data)

class QRCodeView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, table_number):
        url = f"http://localhost:5173/menu?table={table_number}"
        img = qrcode.make(url)
        buffer = io.BytesIO()
        img.save(buffer, format='PNG')
        buffer.seek(0)
        return HttpResponse(buffer.getvalue(), content_type='image/png')
