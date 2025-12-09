from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    StudentViewSet, AttendanceViewSet, GradeViewSet, InvoiceViewSet, TimetableViewSet,
    SubjectViewSet, system_stats, 
)
from . import views

router = DefaultRouter()
router.register(r"students", StudentViewSet)
router.register(r"attendance", AttendanceViewSet)
router.register(r"grades", GradeViewSet)
router.register(r"invoices", InvoiceViewSet)
router.register(r"timetable", TimetableViewSet)
router.register(r"subjects", SubjectViewSet)

urlpatterns = router.urls + [
    path("stats/", system_stats, name="system_stats"),
    path('user-role/', views.get_user_role, name='user_role'),
    path('user-signups/', views.user_signups_last_7_days, name='user_signups'),
]
