from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView
from main.views import health_check, get_user_role
from django.views.generic import RedirectView
from main.serializers import CustomTokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView


# Use your custom serializer in a subclass
class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


urlpatterns = [
    # redirect the root URL `/` → `/admin/`
    path('', RedirectView.as_view(url='/admin/', permanent=False)),

    # admin route
    path('admin/', admin.site.urls),

    # API routes
    path('api/', include('main.urls')),

    # ✅ use your custom view here
    path('token/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # misc
    path('health/', health_check),
]
