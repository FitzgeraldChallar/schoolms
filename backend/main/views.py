# backend/main/views.py
from rest_framework import viewsets, permissions
from .models import Student, Attendance, Grade, FeeInvoice, TimetableEntry, Subject
from .serializers import StudentSerializer, AttendanceSerializer, GradeSerializer, InvoiceSerializer, TimetableSerializer, SubjectSerializer
from .permissions import IsAdminOrTeacher
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import CustomTokenObtainPairSerializer
from .models import User, Student, Subject, Attendance, FeeInvoice, Grade, TimetableEntry
from django.contrib.auth import get_user_model
from datetime import timedelta
from django.utils import timezone


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.select_related("user").all()
    serializer_class = StudentSerializer
    permission_classes = [permissions.IsAuthenticated]

class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = Attendance.objects.all()
    serializer_class = AttendanceSerializer
    permission_classes = [IsAdminOrTeacher]

class GradeViewSet(viewsets.ModelViewSet):
    queryset = Grade.objects.all()
    serializer_class = GradeSerializer
    permission_classes = [IsAdminOrTeacher]

class InvoiceViewSet(viewsets.ModelViewSet):
    queryset = FeeInvoice.objects.all()
    serializer_class = InvoiceSerializer
    permission_classes = [permissions.IsAuthenticated]

class TimetableViewSet(viewsets.ModelViewSet):
    queryset = TimetableEntry.objects.all()
    serializer_class = TimetableSerializer
    permission_classes = [permissions.IsAuthenticated]

class SubjectViewSet(viewsets.ModelViewSet):
    queryset = Subject.objects.all()
    serializer_class = SubjectSerializer
    permission_classes = [permissions.IsAuthenticated]

@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    return Response({"status": "ok", "message": "Backend is running ✅"})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_role(request):
    user = request.user

    return Response({
        "first_name": user.first_name or user.username,  # ✅ prefer first_name
        "username": user.username,
        "role": getattr(user, "role", None) or getattr(user.profile, "role", "Unknown"),
    })

User = get_user_model()

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def system_stats(request):
    """Return system summary stats"""
    total_users = User.objects.count()
    total_students = User.objects.filter(role="student").count()
    total_teachers = User.objects.filter(role="teacher").count()
    total_admins = User.objects.filter(role="admin").count()
    total_parents = User.objects.filter(role="parent").count()
    subjects = Subject.objects.count() if Subject.objects.exists() else 0

    return Response({
        "total_users": total_users,
        "total_students": total_students,
        "total_teachers": total_teachers,
        "total_admins": total_admins,
        "total_parents": total_parents,
        "subjects": subjects,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_signups_last_7_days(request):
    today = timezone.now().date()
    data = []

    for i in range(6, -1, -1):  # last 7 days
        day = today - timedelta(days=i)
        count = User.objects.filter(date_joined__date=day).count()
        data.append({"date": day.strftime("%b %d"), "count": count})

    return Response(data)
