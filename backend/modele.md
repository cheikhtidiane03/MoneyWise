# Modèle de Données - Backend MoneyWise

Ce document décrit les classes (modèles) du backend de l'application MoneyWise, leurs champs, relations et explications. Le backend est implémenté avec Django REST Framework et PostgreSQL, conformément aux recommandations du cahier des charges.

## Technologies Utilisées
- **Backend Framework**: Django + Django REST Framework
- **Base de Données**: PostgreSQL (hébergée sur Neon - neondb)
- **Authentification**: JWT (via djangorestframework-simplejwt)
- **Validation**: Django forms et serializers
- **Sécurité**: Django's built-in password hashing (PBKDF2)

## Classes (Modèles)

### 1. User (Utilisateur)
Représente un utilisateur de l'application. Étend le modèle User de Django pour l'authentification.

**Champs:**
- `id`: AutoField (clé primaire auto-générée)
- `email`: EmailField, unique, required (adresse email de l'utilisateur)
- `password`: CharField, required (mot de passe hashé automatiquement par Django)
- `first_name`: CharField (prénom)
- `last_name`: CharField (nom de famille)
- `is_active`: BooleanField, default: True
- `date_joined`: DateTimeField, auto_now_add (date de création du compte)
- `last_login`: DateTimeField, null=True (dernière connexion)

**Relations:**
- One-to-Many avec Transaction (un utilisateur peut avoir plusieurs transactions)
- One-to-Many avec Category (un utilisateur peut créer plusieurs catégories personnalisées)

**Explications:**
- Utilise Django's authentication system pour la gestion des mots de passe et sessions.
- L'email est unique pour éviter les doublons.
- Pour la réinitialisation de mot de passe, utiliser django.contrib.auth.tokens.PasswordResetTokenGenerator (US003).

### 2. Category (Catégorie)
Représente une catégorie de transaction (ex: "loyer", "alimentation"). Les catégories sont personnalisables par utilisateur.

**Champs:**
- `id`: AutoField (clé primaire auto-générée)
- `name`: CharField, max_length=100, required (nom de la catégorie, ex: "Alimentation")
- `type`: CharField, choices=[('income', 'Income'), ('expense', 'Expense')], required (type de catégorie)
- `user`: ForeignKey to User, on_delete=CASCADE, required (référence à l'utilisateur propriétaire)
- `color`: CharField, max_length=7, default='#000000' (couleur hex pour l'affichage, optionnel)
- `created_at`: DateTimeField, auto_now_add

**Relations:**
- Many-to-One avec User (une catégorie appartient à un utilisateur)
- One-to-Many avec Transaction (une catégorie peut être associée à plusieurs transactions)

**Explications:**
- Les catégories sont liées à un utilisateur spécifique pour permettre la personnalisation (US006).
- Le type utilise Django choices pour différencier revenus et dépenses.
- La couleur facilite la visualisation dans les graphiques (camembert pour la répartition des dépenses).

### 3. Transaction (Transaction)
Représente une transaction financière (revenu ou dépense).

**Champs:**
- `id`: AutoField (clé primaire auto-générée)
- `user`: ForeignKey to User, on_delete=CASCADE, required (référence à l'utilisateur)
- `type`: CharField, choices=[('income', 'Income'), ('expense', 'Expense')], required (type de transaction)
- `amount`: DecimalField, max_digits=10, decimal_places=2, required, min=0 (montant de la transaction)
- `category`: ForeignKey to Category, on_delete=PROTECT, required (référence à la catégorie)
- `description`: TextField, blank=True (description optionnelle)
- `date`: DateField, required, default=timezone.now (date de la transaction)
- `created_at`: DateTimeField, auto_now_add
- `updated_at`: DateTimeField, auto_now

**Relations:**
- Many-to-One avec User (une transaction appartient à un utilisateur)
- Many-to-One avec Category (une transaction appartient à une catégorie)

**Explications:**
- Permet l'ajout, modification et suppression de transactions (US004, US005).
- Le solde disponible est calculé dynamiquement en sommant les revenus et soustrayant les dépenses pour un utilisateur (US007).
- Les transactions sont filtrables par date pour les visualisations mensuelles/annuelles (US010).
- Utilise DecimalField pour éviter les erreurs de précision avec les montants financiers.

## Relations Globales
- **User → Transactions**: Un utilisateur peut avoir 0 à N transactions.
- **User → Categories**: Un utilisateur peut avoir 0 à N catégories personnalisées.
- **Category → Transactions**: Une catégorie peut être associée à 0 à N transactions.
- **Transaction → User**: Chaque transaction appartient à exactement un utilisateur.
- **Transaction → Category**: Chaque transaction appartient à exactement une catégorie.

## Diagramme des Relations
Voici un diagramme ER (Entity-Relationship) illustrant les relations entre les modèles :

```mermaid
erDiagram
    User ||--o{ Category : "owns (1:N)"
    User ||--o{ Transaction : "owns (1:N)"
    Category ||--o{ Transaction : "categorizes (1:N)"
```

- **User** possède plusieurs **Category** (1:N)
- **User** possède plusieurs **Transaction** (1:N)
- **Category** est associée à plusieurs **Transaction** (1:N)

## Calculs et Agrégations
- **Solde disponible**: Calculé avec Django ORM en utilisant Sum et Case pour différencier revenus et dépenses.
- **Répartition par catégorie**: Utilise annotate et group_by pour grouper les dépenses par catégorie et calculer les totaux/pourcentages.
- **Évolution temporelle**: Utilise TruncMonth/TruncYear pour grouper par période et calculer les totaux mensuels/annuels.

## Endpoints API (Aperçu)
- **Auth**: `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/forgot-password`
- **Transactions**: `/api/transactions` (CRUD), `/api/transactions/balance`
- **Categories**: `/api/categories` (CRUD)
- **Export**: `/api/export/transactions` (retourne données JSON pour PDF/Excel)
- **Reports**: `/api/reports/monthly` (génère rapport mensuel)

## Sécurité
- Utilisation de JWT pour l'authentification stateless.
- Hashage des mots de passe avec bcrypt.
- Validation des entrées avec Joi.
- Protection contre les attaques CSRF et XSS.

## Notes d'Implémentation
- Utiliser Django REST Framework pour les API avec JWT authentication.
- Créer des migrations Django pour les modèles : `python manage.py makemigrations && python manage.py migrate`.
- Ajouter des index de base de données sur les ForeignKey et champs de date pour optimiser les requêtes.
- Utiliser des signaux Django pour les calculs automatiques si nécessaire.
- Pour les exports, utiliser Django serializers pour retourner JSON, laisser le frontend gérer PDF/Excel.
- Pour les graphiques, créer des ViewSets avec des méthodes d'agrégation retournant données pour Chart.js.