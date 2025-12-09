# backend/main/permissions.py
from rest_framework import permissions

class IsAdminOrTeacher(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and (request.user.role in ("admin","teacher"))

class IsStudentOwnerOrParent(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        # obj expected to be Student instance
        if request.user.role == "admin":
            return True
        if request.user.role == "student":
            return obj.user == request.user
        if request.user.role == "parent":
            return obj.parent == request.user
        return False
    

