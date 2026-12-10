import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ReservaCard } from "../../components/ReservaCard";
import { useReservasStore } from "../../store/useReservasStore";
import { theme } from "../../theme";
import { Reserva } from "../../types";
import { formatFechaLegible } from "../../utils/formatters";

function aTimestamp(fecha: string, horario: string): number {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  const [horas, minutos] = horario.split(":").map(Number);
  return new Date(anio, mes - 1, dia, horas, minutos, 0, 0).getTime();
}

export default function ReservasScreen() {
  const router = useRouter();
  const reservas = useReservasStore((state) => state.reservas);
  const cancelarReserva = useReservasStore((state) => state.cancelarReserva);

  const reservasOrdenadas = useMemo(() => {
    return [...reservas].sort(
      (a, b) => aTimestamp(a.fecha, a.horario) - aTimestamp(b.fecha, b.horario)
    );
  }, [reservas]);

  const confirmarCancelacion = (reserva: Reserva) => {
    Alert.alert(
      "Cancelar hora médica",
      `¿Seguro que deseas cancelar tu cita con ${reserva.profesionalNombre} el ${formatFechaLegible(
        reserva.fecha
      )} a las ${reserva.horario} hrs? El horario volverá a quedar disponible.`,
      [
        { text: "Mantener hora", style: "cancel" },
        {
          text: "Sí, cancelar",
          style: "destructive",
          onPress: () => {
            cancelarReserva(reserva.id);
            Alert.alert(
              "Reserva cancelada",
              "Tu hora médica fue cancelada y el horario quedó liberado."
            );
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <FlatList
        data={reservasOrdenadas}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          reservasOrdenadas.length > 0 ? (
            <View style={styles.summaryBanner}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color={theme.colors.primaryDark}
              />
              <Text style={styles.summaryText}>
                Tienes{" "}
                <Text style={styles.summaryBold}>
                  {reservasOrdenadas.length === 1
                    ? "1 hora médica agendada"
                    : `${reservasOrdenadas.length} horas médicas agendadas`}
                </Text>
                . Puedes cancelar en cualquier momento para liberar el horario.
              </Text>
            </View>
          ) : undefined
        }
        renderItem={({ item }) => (
          <ReservaCard reserva={item} onCancelar={confirmarCancelacion} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Ionicons
              name="calendar-clear-outline"
              size={42}
              color={theme.colors.textSecondary}
            />
            <Text style={styles.emptyTitle}>No tienes horas agendadas</Text>
            <Text style={styles.emptySubtitle}>
              Cuando reserves una consulta con nuestros profesionales, podrás
              revisarla o cancelarla desde aquí.
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
              onPress={() => router.push("/(tabs)/especialidades")}
              accessibilityRole="button"
              accessibilityLabel="Explorar especialidades para reservar una hora"
            >
              <Text style={styles.primaryButtonText}>Explorar especialidades</Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.md,
    flexGrow: 1,
  },
  summaryBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.primarySoft,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
  },
  summaryText: {
    flex: 1,
    fontSize: theme.fontSize.xs,
    color: theme.colors.primaryDark,
    lineHeight: 18,
  },
  summaryBold: {
    fontWeight: "700",
  },
  emptyCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    alignItems: "center",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.lg,
  },
  emptyTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: "700",
    color: theme.colors.text,
  },
  emptySubtitle: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  primaryButton: {
    marginTop: theme.spacing.xs,
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: theme.radius.md,
    minHeight: 44,
    justifyContent: "center",
  },
  primaryButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: "700",
    color: theme.colors.white,
  },
  pressed: {
    opacity: 0.8,
  },
});