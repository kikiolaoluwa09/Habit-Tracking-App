import { useAuth } from "@/lib/auth-context";
import { useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, View, StyleSheet, Platform } from "react-native";
import { Text, TextInput, Button, useTheme} from "react-native-paper";

export default function AuthScreen() {
  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string | null>("");

  const router = useRouter();

  const theme = useTheme();

  const { signUp, signIn } = useAuth();

  async function handleAuth() {
    if (!email || !password) {
      setError("Email and password are required");
      return;
    }
    if(password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }
    setError(null);

    if (isSignUp) {
       const error  = await signUp(email, password);
       if(error) {
        setError(error);
        return
       }
  }else{
      await signIn(email, password);
       if(error) {
        setError(error);
        return
       }

       router.replace("/(tabs)/index");
  }
  }
  const handleSwitchMode = () => {
    setIsSignUp((prev) => !prev);
  };
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.content}>
        <Text style={styles.title} variant="headlineMedium">
          {isSignUp ? "Create Account" : "Welcome Back"}
        </Text>
        <TextInput
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="example@gmail.com"
          mode="outlined"
          style={styles.input}
          onChangeText={setEmail}
        />
        <TextInput
          label="Password"
          autoCapitalize="none"
          secureTextEntry    
          placeholder="enter your password"
          mode="outlined"
          style={styles.input}
          onChangeText={setPassword}
        />
        {error && <Text style={{color: theme.colors.error}}>{error}</Text>}

        <Button mode="contained" style={styles.button} onPress={handleAuth}>
          {isSignUp ? "Sign up" : "Sign in"}
        </Button>
        <Button mode="text" onPress={handleSwitchMode}
        style={styles.switchModeButton}
        >
          {isSignUp
            ? "Do you have an account? Sign In"
            : "Don't have an account? Sign Up"}
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flex: 1,
    padding: 16,
    justifyContent: "center",
    gap: 16,
  },
  title: {
    textAlign: "center",
    marginBottom: 24,
  },
  input: {
    marginBottom: 16,
  },
  button: {
    textAlign: "center",
    marginTop: 8,
  },
  switchModeButton: {
    marginTop: 16,
  }
})
  