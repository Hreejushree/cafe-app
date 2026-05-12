from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

router = DefaultRouter()
router.register(r'categories', views.CategoryViewSet, basename='category')
router.register(r'menu', views.MenuItemViewSet, basename='menu')
router.register(r'orders', views.OrderViewSet, basename='order')

admin_router = DefaultRouter()
admin_router.register(r'menu', views.AdminMenuItemViewSet, basename='admin-menu')
admin_router.register(r'categories', views.AdminCategoryViewSet, basename='admin-category')
admin_router.register(r'users', views.AdminUserViewSet, basename='admin-user')

urlpatterns = [
    path('api/', include(router.urls)),
    path('api/popular/', views.PopularItemsView.as_view(), name='popular'),
    path('api/recommendations/<int:item_id>/', views.RecommendationView.as_view(), name='recommendations'),
    path('api/qr/<int:table_number>/', views.QRCodeView.as_view(), name='qr-code'),
    path('api/admin/', include(admin_router.urls)),
    path('api/me/', views.MeView.as_view(), name='me'),
    path('api/register/', views.RegisterView.as_view(), name='register'),
    path('api/otp/request/', views.OTPRequestView.as_view(), name='otp-request'),
    path('api/otp/verify/', views.OTPVerifyView.as_view(), name='otp-verify'),
    path('api/forgot-password/', views.ForgotPasswordView.as_view(), name='forgot-password'),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]