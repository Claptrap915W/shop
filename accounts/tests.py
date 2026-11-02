import json

from django.contrib.auth.models import User
from django.test import TestCase, override_settings
from django.urls import reverse

from products.models import Category, Product


@override_settings(ALLOWED_HOSTS=['testserver', 'localhost', '127.0.0.1'])
class RegisterApiTests(TestCase):
    def test_register_creates_user_and_logs_in(self):
        response = self.client.post(
            reverse('api-register'),
            data=json.dumps({
                'username': 'p10user',
                'email': 'p10@test.com',
                'password1': 'StrongPass123!',
                'password2': 'StrongPass123!',
            }),
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(User.objects.filter(username='p10user').exists())

        me = self.client.get(reverse('api-profile'))
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.json()['username'], 'p10user')

    def test_register_password_mismatch_does_not_create_user(self):
        response = self.client.post(
            reverse('api-register'),
            data=json.dumps({
                'username': 'p10bad',
                'email': 'p10bad@test.com',
                'password1': 'StrongPass123!',
                'password2': 'DifferentPass123!',
            }),
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 400)
        self.assertFalse(User.objects.filter(username='p10bad').exists())


@override_settings(ALLOWED_HOSTS=['testserver', 'localhost', '127.0.0.1'])
class FavouritesAndProfileApiTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user('favuser', password='pw')
        category = Category.objects.create(name='Fav Cat', slug='fav-cat')
        self.product = Product.objects.create(
            category=category,
            name='Fav Product',
            slug='fav-product',
            base_price='19.90',
        )

    def test_favourites_requires_login(self):
        listed = self.client.get(reverse('api-favourites'))
        self.assertEqual(listed.status_code, 403)

        toggled = self.client.post(
            reverse('api-toggle-favourite', args=[self.product.id]),
        )
        self.assertEqual(toggled.status_code, 403)

    def test_toggle_adds_then_removes_and_list_contains_product(self):
        self.client.force_login(self.user)

        added = self.client.post(
            reverse('api-toggle-favourite', args=[self.product.id]),
        )
        self.assertEqual(added.status_code, 200)
        self.assertEqual(added.json()['status'], 'added')
        self.assertEqual(added.json()['product_id'], self.product.id)

        listed = self.client.get(reverse('api-favourites'))
        self.assertEqual(listed.status_code, 200)
        ids = {item['id'] for item in listed.json()}
        self.assertIn(self.product.id, ids)

        removed = self.client.post(
            reverse('api-toggle-favourite', args=[self.product.id]),
        )
        self.assertEqual(removed.status_code, 200)
        self.assertEqual(removed.json()['status'], 'removed')

        listed_after = self.client.get(reverse('api-favourites'))
        ids_after = {item['id'] for item in listed_after.json()}
        self.assertNotIn(self.product.id, ids_after)

    def test_profile_includes_points_and_phone(self):
        profile = self.user.profile
        profile.phone = '0912345678'
        profile.points = 100
        profile.save()
        self.client.force_login(self.user)

        response = self.client.get(reverse('api-profile'))
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body['phone'], '0912345678')
        self.assertEqual(body['points'], 100)
