# backend/main/serializers.py
from rest_framework import serializers
from .models import User, Student, Attendance, Grade, FeeInvoice, TimetableEntry, Subject
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id","username","first_name","last_name","email","role")

class AttendanceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attendance
        fields = "__all__"

class GradeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Grade
        fields = "__all__"

class InvoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = FeeInvoice
        fields = "__all__"

class TimetableSerializer(serializers.ModelSerializer):
    class Meta:
        model = TimetableEntry
        fields = "__all__"

class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = "__all__"

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        # ✅ Add custom claims
        token["role"] = user.role
        token["username"] = user.username
        token["full_name"] = user.get_full_name()
        return token

class StudentSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = (
            "id",
            "full_name",
            "student_id",
            "grade_level",
            "status",
            "date_of_birth",
            "address",
            "contact_number",
            "parent_name",
            "parent_phone",
            "parent_email",
        )

    def get_full_name(self, obj):
        return obj.user.get_full_name() or obj.user.username


    