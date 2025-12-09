# backend/main/admin.py

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Student, Attendance, Subject, Grade, FeeInvoice, TimetableEntry


class StudentInline(admin.StackedInline):
    model = Student
    can_delete = False
    extra = 0
    fk_name = "user"   # <-- IMPORTANT (ensures correct relation)


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    fieldsets = BaseUserAdmin.fieldsets + (
        ("Role", {"fields": ("role",)}),
    )

    list_display = (
        "username",
        "email",
        "first_name",
        "last_name",
        "role",
        "is_staff",
    )

    def get_inline_instances(self, request, obj=None):
        """Show Student inline ONLY for users with role = student."""
        if obj and obj.role == "student":
            return [StudentInline(self.model, self.admin_site)]
        return []


# -------------------------------------------
# STUDENT ADMIN (FIXED admission_number → student_id)
# -------------------------------------------
@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ("user", "student_id", "grade_level", "parent")
    search_fields = ("user__username", "student_id")


# Other models
admin.site.register(Attendance)
admin.site.register(Subject)
admin.site.register(Grade)
admin.site.register(FeeInvoice)
admin.site.register(TimetableEntry)
