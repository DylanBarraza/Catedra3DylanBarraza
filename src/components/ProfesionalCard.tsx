import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme";
import { Profesional } from "../types";
import { formatCLP } from "../utils/formatters";

interface ProfesionalCardProps {
  profesional: Profesional;
  onReservar: (profesionalId: string) => void;
}

export function ProfesionalCard({
  profesional,
  onReservar,
}: ProfesionalCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Image
          source={{ uri: profesional.imagen }}
          style={styles.avatar}
          accessibilityLabel={`Fotografía de ${profesional.nombre}`}
        />
        <View style={styles.headerInfo}>
          <View style={styles.specialtyPill}>
            <Text style={styles.specialtyText}>{profesional.especialidad}</Text>
          </View>
          <Text style={styles.name}>{profesional.nombre}</Text>
          <View style={styles.boxRow}>
            <Ionicons
              name="location-outline"
              size={14}
              color={theme.colors.textSecondary}
            />
            <Text style={styles.boxText}>{profesional.box}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.description}>{profesional.descripcion}</Text>

      <View style={styles.footerRow}>
        <View>
          <Text style={styles.priceLabel}>Valor consulta</Text>
          <Text style={styles.priceValue}>
            {formatCLP(profesional.valorConsulta)}
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.reserveButton,
            pressed && styles.pressed,
          ]}
          onPress={() => onReservar(profesional.id)}
          accessibilityRole="button"
          accessibilityLabel={`Reservar hora médica con ${profesional.nombre}`}
          accessibilityHint="Abre el formulario para elegir fecha y horario"
        >
          <Ionicons
            name="calendar-outline"
            size={18}
            color={theme.colors.white}
          />
          <Text style={styles.reserveButtonText}>Reservar hora</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    gap: theme.spacing.sm,
  },
  headerRow: {
    flexDirection: "row",
    gap: theme.spacing.md,
    alignItems: "center",
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.borderLight,
  },
  headerInfo: {
    flex: 1,
    gap: 4,
  },
  specialtyPill: {
    alignSelf: "flex-start",
    backgroundColor: theme.colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
  },
  specialtyText: {
    fontSize: theme.fontSize.xs,
    fontWeight: "700",
    color: theme.colors.primaryDark,
  },
  name: {
    fontSize: theme.fontSize.md,
    fontWeight: "700",
    color: theme.colors.text,
  },
  boxRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  boxText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  description: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  footerRow: {
    marginTop: theme.spacing.xs,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  priceLabel: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  priceValue: {
    fontSize: theme.fontSize.lg,
    fontWeight: "800",
    color: theme.colors.text,
  },
  reserveButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: theme.colors.primary,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: theme.radius.md,
    minHeight: 44,
  },
  reserveButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: "700",
    color: theme.colors.white,
  },
  pressed: {
    opacity: 0.8,
  },
});