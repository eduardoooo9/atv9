import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";

export default function HomeScreen({ navigation }) {
  const handleLogout = async () => {
    await signOut(auth);
    navigation.replace("Login");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Bem-vindo, Dudu! 🏠</Text>
      <View style={styles.buttons}>
        <Button title="📇 Gerenciar Contatos" onPress={() => navigation.navigate("Contacts")} />
      </View>
      <View style={styles.buttons}>
        <Button title="Sair" color="red" onPress={handleLogout} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  text: { fontSize: 22, marginBottom: 20 },
  buttons: { marginVertical: 8, width: 200 }
});
