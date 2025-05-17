import { View, Text, StyleSheet, TouchableOpacity, TextInput, Platform } from 'react-native';
import { useState } from 'react';
import { LogOut, User } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, loading, error, login, register, logout } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });

  async function handleLogin() {
    try {
      await login(loginForm.email, loginForm.password);
      router.replace('/');
    } catch (err) {
      // Error is handled by the hook
    }
  }

  async function handleRegister() {
    try {
      await register(
        registerForm.name,
        registerForm.email,
        registerForm.password,
        registerForm.phone
      );
      setIsLogin(true);
    } catch (err) {
      // Error is handled by the hook
    }
  }

  async function handleLogout() {
    try {
      await logout();
      router.replace('/');
    } catch (err) {
      console.error('Logout error:', err);
    }
  }

  if (user) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <User size={40} color="#fff" />
          </View>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userEmail}>{user.email}</Text>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color="#FF4D4D" />
          <Text style={styles.logoutButtonText}>Выйти</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {isLogin ? 'Вход в аккаунт' : 'Регистрация'}
        </Text>
      </View>

      {error && <Text style={styles.errorText}>{error}</Text>}

      {isLogin ? (
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={loginForm.email}
            onChangeText={(text) => setLoginForm({ ...loginForm, email: text })}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Пароль"
            value={loginForm.password}
            onChangeText={(text) => setLoginForm({ ...loginForm, password: text })}
            secureTextEntry
          />
          <TouchableOpacity 
            style={styles.submitButton} 
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.submitButtonText}>
              {loading ? 'Загрузка...' : 'Войти'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.switchButton}
            onPress={() => setIsLogin(false)}
          >
            <Text style={styles.switchButtonText}>
              Нет аккаунта? Зарегистрироваться
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Имя"
            value={registerForm.name}
            onChangeText={(text) => setRegisterForm({ ...registerForm, name: text })}
          />
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={registerForm.email}
            onChangeText={(text) => setRegisterForm({ ...registerForm, email: text })}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Пароль"
            value={registerForm.password}
            onChangeText={(text) => setRegisterForm({ ...registerForm, password: text })}
            secureTextEntry
          />
          <TextInput
            style={styles.input}
            placeholder="Телефон"
            value={registerForm.phone}
            onChangeText={(text) => setRegisterForm({ ...registerForm, phone: text })}
            keyboardType="phone-pad"
          />
          <TouchableOpacity 
            style={styles.submitButton} 
            onPress={handleRegister}
            disabled={loading}
          >
            <Text style={styles.submitButtonText}>
              {loading ? 'Загрузка...' : 'Зарегистрироваться'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.switchButton}
            onPress={() => setIsLogin(true)}
          >
            <Text style={styles.switchButtonText}>
              Уже есть аккаунт? Войти
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingTop: Platform.OS === 'ios' ? 60 : 16,
    paddingBottom: 16,
    paddingHorizontal: 16,
    backgroundColor: '#FF4D4D',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#fff',
  },
  form: {
    padding: 16,
  },
  input: {
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  submitButton: {
    backgroundColor: '#FF4D4D',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  switchButton: {
    marginTop: 16,
    alignItems: 'center',
  },
  switchButtonText: {
    color: '#FF4D4D',
    fontSize: 16,
  },
  errorText: {
    color: '#FF4D4D',
    fontSize: 14,
    marginHorizontal: 16,
    marginBottom: 16,
    textAlign: 'center',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f1f1',
  },
  logoutButtonText: {
    color: '#FF4D4D',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});