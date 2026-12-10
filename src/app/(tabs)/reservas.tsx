import { StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";

export default function ReservasScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mis Horas Agendadas</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.background,
    padding: theme.spacing.md,
  },
  title: {
    fontSize: theme.fontSize.lg,
    fontWeight: "700",
    color: theme.colors.text,
  },
});