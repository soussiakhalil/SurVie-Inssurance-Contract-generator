# 🔧 Création d'un Utilisateur Administrateur

## 🎯 Pour Tester le Dashboard Administrateur

Voici comment créer un utilisateur administrateur pour tester le dashboard :

### 1. **Méthode Temporaire (Pour Tests)**

Modifiez temporairement le service d'authentification pour forcer le rôle admin :

```typescript
// Dans src/app/auth/auth.ts
// Ajoutez cette méthode temporaire :

createTestAdmin() {
  // Créer un utilisateur de test avec rôle admin
  const testAdminUser: FirebaseUser = {
    uid: 'admin-test-001',
    email: 'admin@surevie.com',
    displayName: 'Admin SureVie',
    role: 'admin',
    isActive: true,
    emailVerified: true,
    createdAt: { toDate: () => new Date() } as any,
    lastLoginAt: { toDate: () => new Date() } as any
  };

  // Simuler la connexion
  this.currentUserSubject.next(testAdminUser);
  localStorage.setItem('surevie_user', JSON.stringify(testAdminUser));
  
  console.log('✅ Admin test user created and logged in');
  return testAdminUser;
}
```

### 2. **Utilisation du Compte Admin Test**

Dans la console du navigateur, exécutez :

```javascript
// Ouvrir la console (F12) et exécuter :
// (Assurez-vous d'être sur la page SureVie)

// Méthode 1: Via le service d'auth (si disponible)
const authService = window.ng?.getComponent(document.body)?.injector?.get('AuthService');
if (authService) {
  authService.createTestAdmin();
}

// Méthode 2: Directement via localStorage
const testAdmin = {
  uid: 'admin-test-001',
  email: 'admin@surevie.com',
  displayName: 'Admin SureVie',
  role: 'admin',
  isActive: true,
  emailVerified: true,
  createdAt: { toDate: () => new Date() },
  lastLoginAt: { toDate: () => new Date() }
};

localStorage.setItem('surevie_user', JSON.stringify(testAdmin));
window.location.reload(); // Recharger la page
```

### 3. **Accès au Dashboard Admin**

Une fois connecté en tant qu'admin :

1. **Via URL directe** : `http://localhost:4200/admin/dashboard`
2. **Via navigation** : Cliquer sur l'avatar → "🔧 Admin Dashboard"
3. **Via menu mobile** : Menu hamburger → "🔧 Admin Dashboard"

### 4. **Vérification des Droits**

Le système vérifiera automatiquement :
- ✅ Utilisateur authentifié
- ✅ Rôle = 'admin'
- ✅ Compte actif

Si l'une de ces conditions n'est pas remplie :
- ❌ Redirection vers login (si non authentifié)
- ❌ Redirection vers dashboard normal (si pas admin)
- ❌ Message d'erreur "Droits administrateur requis"

### 5. **Fonctionnalités Testables**

Une fois dans le dashboard admin, vous pouvez tester :

#### **Vue d'ensemble**
- Statistiques des utilisateurs, contrats, courtiers
- Activité récente
- Cartes de métriques colorées

#### **Gestion des Utilisateurs**
- Liste des utilisateurs (données de test)
- Recherche et filtrage
- Actions d'activation/désactivation

#### **Gestion des Contrats**
- Liste des contrats avec données réelles de Firebase
- Filtrage par statut
- Visualisation des détails

#### **Gestion des Courtiers**
- Liste des courtiers (données mock ou réelles)
- Système de vérification
- Ajout/modification

#### **Gestion des Services Tiers**
- Catalogue des services
- Vérification des partenaires
- Gestion des types de services

#### **Paramètres Système**
- Configuration générale
- Limites et quotas
- Notifications

### 6. **Données de Test Disponibles**

Le dashboard utilise un mélange de :
- **Données réelles** : Contrats Firebase, courtiers, services tiers
- **Données mock** : Utilisateurs, activité récente, statistiques
- **Configuration** : Paramètres système avec valeurs par défaut

### 7. **Nettoyage Après Tests**

Pour revenir à un utilisateur normal :

```javascript
// Dans la console du navigateur
localStorage.removeItem('surevie_user');
window.location.reload();
```

Ou se déconnecter via l'interface utilisateur.

---

## 🎯 **Comptes de Test Recommandés**

### **Admin Principal**
- Email: `admin@surevie.com`
- Rôle: `admin`
- Accès: Dashboard complet

### **Courtier Test**
- Email: `broker@surevie.com`
- Rôle: `broker`
- Accès: Dashboard courtier uniquement

### **Utilisateur Standard**
- Email: `user@surevie.com`
- Rôle: `user`
- Accès: Dashboard utilisateur uniquement

---

## ⚠️ **Important pour la Production**

1. **Supprimer les méthodes de test** avant le déploiement
2. **Implémenter la création d'admin** via Firebase Admin SDK
3. **Configurer les rôles** dans Firestore Security Rules
4. **Mettre en place l'audit** des actions administratives

Le dashboard admin est maintenant **prêt pour les tests** ! 🚀
