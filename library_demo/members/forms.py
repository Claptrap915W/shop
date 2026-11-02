"""WORKED：對應 shop 的 accounts/forms.py::RegisterForm，沙用 Django 內建登錄流程。"""

from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User


class RegisterForm(UserCreationForm):
    email = forms.EmailField()

    class Meta:
        model = User
        fields = ["username", "email", "password1", "password2"]
