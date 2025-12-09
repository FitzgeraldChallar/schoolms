# backend/main/models.py
from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    ROLE_CHOICES = (
        ("admin", "Admin"),
        ("teacher", "Teacher"),
        ("student", "Student"),
        ("parent", "Parent"),
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="student")

    def is_teacher(self):
        return self.role == "teacher"

    def is_admin(self):
        return self.role == "admin"

    def is_student(self):
        return self.role == "student"

    def is_parent(self):
        return self.role == "parent"


# -----------------------------
# 🚀 This is your ONLY student profile model
# -----------------------------
class Student(models.Model):
    user = models.OneToOneField(
        "main.User",
        on_delete=models.CASCADE,
        related_name="student_profile"
    )

    # Student Identity
    student_id = models.CharField(max_length=50, null=True, blank=True)
    grade_level = models.CharField(max_length=20)

    # Status
    status = models.CharField(
        max_length=20,
        choices=[
            ("active", "Active"),
            ("promoted", "Promoted"),
            ("expelled", "Expelled"),
            ("graduated", "Graduated"),
            ("suspended", "Suspended"),
            ("demoted", "Demoted"),
        ],
        default="active",
    )

    # Additional Student Info
    date_of_birth = models.DateField(null=True, blank=True)
    address = models.CharField(max_length=255, blank=True)
    contact_number = models.CharField(max_length=30, blank=True)

    # Parent Info
    parent = models.ForeignKey(
        "main.User",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="children"
    )
    parent_name = models.CharField(max_length=255, blank=True)
    parent_phone = models.CharField(max_length=50, blank=True)
    parent_email = models.EmailField(blank=True)

    def __str__(self):
        return f"{self.user.get_full_name()} ({self.student_id})"


class Attendance(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name="attendance_records")
    date = models.DateField()
    status_choices = (("present", "Present"), ("absent", "Absent"), ("late", "Late"))
    status = models.CharField(max_length=10, choices=status_choices)
    notes = models.TextField(blank=True, null=True)

    class Meta:
        unique_together = ("student", "date")


class Subject(models.Model):
    name = models.CharField(max_length=100)
    code = models.CharField(max_length=20, blank=True, null=True)

    def __str__(self):
        return self.name


class Grade(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name="grades")
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE)
    term = models.CharField(max_length=50)  # e.g., "2025 Term 1"
    score = models.FloatField()
    max_score = models.FloatField(default=100)


class FeeInvoice(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name="invoices")
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    due_date = models.DateField()
    paid = models.BooleanField(default=False)
    reference = models.CharField(max_length=100, blank=True, null=True)


class TimetableEntry(models.Model):
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE)
    teacher = models.ForeignKey(
        "main.User",
        on_delete=models.SET_NULL,
        null=True,
        related_name="timetable"
    )
    grade_level = models.CharField(max_length=50)
    day_of_week = models.IntegerField()  # 0=Monday ... 6=Sunday
    start_time = models.TimeField()
    end_time = models.TimeField()
