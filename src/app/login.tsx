
import * as Haptics from "expo-haptics";
import { useRouter, type Href } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { supabase } from "../lib/supabase";
import { styles } from "../styles";

async function strongVibration() {
  for (let i = 0; i < 3; i++) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    if (i < 2) {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }
}

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [callsign, setCallsign] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleAuth() {
    setMessage("");

    const cleanEmail = email.trim();
    const cleanCallsign = callsign.trim();

    if (!cleanEmail || !password) {
      setMessage("Email dan password wajib diisi.");
      return;
    }

    if (isRegistering && !cleanCallsign) {
      setMessage("Nama pengguna wajib diisi.");
      return;
    }

    if (isRegistering && password.length < 6) {
      setMessage("Password minimal 6 karakter.");
      return;
    }

    try {
      setLoading(true);

      if (isRegistering) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              callsign: cleanCallsign,
            },
          },
        });

        if (error) throw error;

        if (data.session) {
          const { error: signOutError } = await supabase.auth.signOut();
          if (signOutError) throw signOutError;
        }

        setMessage(
          "Pendaftaran berhasil! Silakan masuk menggunakan akun yang sudah dibuat.",
        );

        setPassword("");
        setCallsign("");
        setIsRegistering(false);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) throw error;

        let isAdmin = data.user?.app_metadata?.role === "admin";
        if (!isAdmin && data.user) {
          const { data: profileData } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", data.user.id)
            .maybeSingle();
          isAdmin = profileData?.role === "admin";
        }

        await strongVibration();
        router.replace((isAdmin ? "/admin" : "/(tabs)/home") as Href);
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan. Silakan coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsRegistering(!isRegistering);
    setMessage("");
    setPassword("");
    setShowPassword(false);
    setCallsign("");
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.loginTitle}>Kedai Tong Djajakarta</Text>

          <Text style={styles.loginSubtitle}>
            {isRegistering
              ? "Buat akun baru untuk mulai memesan."
              : "Silakan masuk ke akun kamu."}
          </Text>

          {isRegistering && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nama Pengguna</Text>
              <TextInput
                style={styles.input}
                placeholder="Masukkan nama pengguna"
                value={callsign}
                onChangeText={setCallsign}
                editable={!loading}
                autoCapitalize="words"
              />
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Masukkan password"
                placeholderTextColor="#9CA3AF"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword ? "Sembunyikan password" : "Lihat password"
                }
                onPress={() => setShowPassword((prev) => !prev)}
                disabled={loading}
                style={styles.eyeButton}
                hitSlop={8}
              >
                <SymbolView
                  name={showPassword ? "eye.slash" : "eye"}
                  size={20}
                  tintColor="#6B7280"
                  fallback={
                    <Text style={{ fontSize: 16, color: "#6B7280" }}>
                      {showPassword ? "🙈" : "👁"}
                    </Text>
                  }
                />
              </Pressable>
            </View>
          </View>

          {message !== "" && (
            <Text
              style={[
                styles.message,
                message.startsWith("Pendaftaran berhasil!")
                  ? styles.successMessage
                  : styles.errorMessage,
              ]}
            >
              {message}
            </Text>
          )}

          <Pressable
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleAuth}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.loginButtonText}>
                {isRegistering ? "Daftar" : "Masuk"}
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={switchMode}
            disabled={loading}
            style={styles.switchButton}
          >
            <Text style={styles.switchText}>
              {isRegistering
                ? "Sudah punya akun? Masuk"
                : "Belum punya akun? Daftar"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
