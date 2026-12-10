import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme";
import { Reserva } from "../types";
import { formatCLP, formatFechaLegible } from "../utils/formatters";

interface ReservaCardProps {
  reserva: Reserva;
  onCancelar: (reserva: Reserva) => void;
}

export function ReservaCard({ reserva, onCancelar }: ReservaCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.statusPill}>
          <Ionicons
            name="checkmark-circle"
            size={15}
            color={theme.colors.success}
          />
          <Text style={styles.statusText}>Confirmada</Text>
        </View>
        <Text style={styles.priceText}>{formatCLP(reserva.valorConsulta)}</Text>
      </View>

      <View style={styles.dateBox}>
        <Ionicons
          name="calendar-outline"
          size={18}
          color={theme.colors.primary}
        />
        <Text style={styles.dateText}>
          {formatFechaLegible(reserva.fecha)} · {reserva.horario} hrs
        </Text>
      </View>

      <View style={styles.doctorBlock}>
        <Text style={styles.doctorName}>{reserva.profesionalNombre}</Text>
        <Text style={styles.specialtyText}>
          {reserva.especialidad} · {reserva.box}
        </Text>
      </View>

      <View style={styles.detailsBlock}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Paciente:</Text>
          <Text style={styles.detailValue}>{reserva.pacienteNombre}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>RUT:</Text>
          <Text style={styles.detailValue}>{reserva.pacienteRut}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Motivo:</Text>
          <Text style={styles.detailValue}>{reserva.motivo}</Text>
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.cancelButton,
          pressed && styles.pressed,
        ]}
        onPress={() => onCancelar(reserva)}
        accessibilityRole="button"
        accessibilityLabel={`Cancelar hora médica con ${reserva.profesionalNombre} el ${formatFechaLegible(reserva.fecha)} a las ${reserva.horario}`}
        accessibilityHint="Solicita confirmación antes de anular la reserva y liberar el horario"
      >
        <Ionicons
          name="close-circle-outline"
          size={18}
          color={theme.colors.danger}
        />
        <Text style={styles.cancelButtonText}>Cancelar hora médica</Text>
      </Pressable>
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
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: theme.colors.successSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  statusText: {
    fontSize: theme.fontSize.xs,
    fontWeight: "700",
    color: theme.colors.success,
  },
  priceText: {
    fontSize: theme.fontSize.md,
    fontWeight: "800",
    color: theme.colors.text,
  },
  dateBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: theme.colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: theme.radius.sm,
  },
  dateText: {
    fontSize: theme.fontSize.sm,
    fontWeight: "700",
    color: theme.colors.primaryDark,
  },
  doctorBlock: {
    gap: 2,
  },
  doctorName: {
    fontSize: theme.fontSize.md,
    fontWeight: "700",
    color: theme.colors.text,
  },
  specialtyText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  detailsBlock: {
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
    gap: 4,
  },
  detailRow: {
    flexDirection: "row",
    gap: 6,
  },
  detailLabel: {
    fontSize: theme.fontSize.xs,
    fontWeight: "700",
    color: theme.colors.textSecondary,
    minWidth: 64,
  },
  detailValue: {
    flex: 1,
    fontSize: theme.fontSize.xs,
    color: theme.colors.text,
  },
  cancelButton: {
    marginTop: theme.spacing.xs,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: theme.colors.dangerSoft,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    minHeight: 44,
  },
  cancelButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: "700",
    color: theme.colors.danger,
  },
  pressed: {
    opacity: 0.78,
  },
});