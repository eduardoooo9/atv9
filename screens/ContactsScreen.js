import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { db, auth } from "../firebaseConfig";
import { ref, push, onValue, remove, update } from "firebase/database";

export default function ContactsScreen() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [contacts, setContacts] = useState([]);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const contactsRef = ref(db, "contacts/" + user.uid);
    const unsubscribe = onValue(contactsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const contactList = Object.entries(data).map(([id, value]) => ({ id, ...value }));
        setContacts(contactList);
      } else {
        setContacts([]);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleSave = async () => {
    const user = auth.currentUser;
    if (!user || name.trim() === "" || phone.trim() === "") return;

    const contactsRef = ref(db, "contacts/" + user.uid);

    if (editingId) {
      await update(ref(db, `contacts/${user.uid}/${editingId}`), { name, phone });
      setEditingId(null);
    } else {
      await push(contactsRef, { name, phone });
    }

    setName("");
    setPhone("");
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setName(item.name);
    setPhone(item.phone);
  };

  const handleDelete = async (id) => {
    const user = auth.currentUser;
    await remove(ref(db, `contacts/${user.uid}/${id}`));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📇 Seus Contatos</Text>

      <TextInput
        style={styles.input}
        placeholder="Nome"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Telefone"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <Button
        title={editingId ? "Salvar Alterações" : "Adicionar Contato"}
        onPress={handleSave}
      />

      <FlatList
        data={contacts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.contactItem}>
            <View>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.phone}>{item.phone}</Text>
            </View>
            <View style={styles.actions}>
              <TouchableOpacity onPress={() => handleEdit(item)} style={styles.btnEdit}>
                <Text style={styles.btnText}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.btnDelete}>
                <Text style={styles.btnText}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "bold", textAlign: "center", marginBottom: 15 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
  },
  contactItem: {
    backgroundColor: "#f2f2f2",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  name: { fontSize: 18, fontWeight: "bold" },
  phone: { color: "#555" },
  actions: { flexDirection: "row", gap: 10 },
  btnEdit: { backgroundColor: "#4CAF50", padding: 8, borderRadius: 5 },
  btnDelete: { backgroundColor: "#E53935", padding: 8, borderRadius: 5 },
  btnText: { color: "#fff", fontWeight: "bold" },
});
