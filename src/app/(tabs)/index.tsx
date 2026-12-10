import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import dbData from "../../data/db.json";
import { useReservasStore } from "../../store/useReservasStore";
import { theme } from "../../theme";
import { Database } from "../../types";
import { formatFechaLegible } from "../../utils/formatters";

const db = dbData as Database;

export default function InicioScreen() {
  const router = useRouter();
  const reservas = useReservasStore((state) => state.reservas);
  const obtenerProximaReserva = useReservasStore(
    (state) => state.obtenerProximaReserva
  );

  const proximaReserva = useMemo(
    () => obtenerProximaReserva(),
    [reservas, obtenerProximaReserva]
  );

  const textoCantidadReservas =
    reservas.length === 0
      ? "Sin horas activas"
      : reservas.length === 1
        ? "1 hora agendada"
        : `${reservas.length} horas agendadas`;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Encabezado / Identidad visual y bienvenida */}
      <View style={styles.heroCard}>
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="medical" size={24} color={theme.colors.primary} />
          </View>
          <View style={styles.brandTextContainer}>
            <Text style={styles.brandName}>{db.centroMedico.nombre}</Text>
            <Text style={styles.brandSlogan}>{db.centroMedico.eslogan}</Text>
          </View>
        </View>

        <Text style={styles.welcomeTitle}>¡Bienvenido/a!</Text>
        <Text style={styles.welcomeSubtitle}>
          Consulta nuestros profesionales por especialidad y reserva tu hora
          médica en segundos, sin llamadas ni filas.
        </Text>

        <View style={styles.infoStrip}>
          <View style={styles.infoRow}>
            <Ionicons
              name="location-outline"
              size={16}
              color={theme.colors.primarySoft}
            />
            <Text style={styles.infoText}>{db.centroMedico.direccion}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons
              name="time-outline"
              size={16}
              color={theme.colors.primarySoft}
            />
            <Text style={styles.infoText}>
              {db.centroMedico.horarioAtencion}
            </Text>
          </View>
        </View>
      </View>

      {/* Próxima hora médica */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tu próxima hora médica</Text>

        {proximaReserva ? (
          <View style={styles.nextAppointmentCard}>
            <View style={styles.nextHeader}>
              <View style={styles.statusPill}>
                <Ionicons
                  name="checkmark-circle"
                  size={15}
                  color={theme.colors.success}
                />
                <Text style={styles.statusPillText}>Confirmada</Text>
              </View>
              <Text style={styles.nextDateText}>
                {formatFechaLegible(proximaReserva.fecha)} ·{" "}
                {proximaReserva.horario} hrs
              </Text>
            </View>

            <Text style={styles.nextDoctor}>
              {proximaReserva.profesionalNombre}
            </Text>
            <Text style={styles.nextSpecialty}>
              {proximaReserva.especialidad} · {proximaReserva.box}
            </Text>

            <View style={styles.nextFooter}>
              <Text style={styles.nextPatient} numberOfLines={1}>
                Paciente: {proximaReserva.pacienteNombre}
              </Text>
              <Pressable
                style={({ pressed }) => [
                  styles.linkButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => router.push("/(tabs)/reservas")}
                accessibilityRole="button"
                accessibilityLabel="Ver detalle de mis horas médicas agendadas"
              >
                <Text style={styles.linkButtonText}>Ver detalle</Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={theme.colors.primary}
                />
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.emptyAppointmentCard}>
            <Ionicons
              name="calendar-clear-outline"
              size={32}
              color={theme.colors.textSecondary}
            />
            <Text style={styles.emptyTitle}>No tienes horas próximas</Text>
            <Text style={styles.emptySubtitle}>
              Explora nuestras especialidades y agenda una consulta cuando lo
              necesites.
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
              onPress={() => router.push("/(tabs)/especialidades")}
              accessibilityRole="button"
              accessibilityLabel="Agendar una nueva hora médica"
            >
              <Text style={styles.primaryButtonText}>Agendar hora médica</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Accesos rápidos */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Accesos rápidos</Text>
        <View style={styles.quickGrid}>
          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/(tabs)/especialidades")}
            accessibilityRole="button"
            accessibilityLabel="Ir a especialidades médicas y profesionales"
            accessibilityHint="Permite buscar médicos y reservar una consulta"
          >
            <View style={styles.quickIconBox}>
              <Ionicons
                name="medkit-outline"
                size={24}
                color={theme.colors.primary}
              />
            </View>
            <Text style={styles.quickTitle}>Especialidades</Text>
            <Text style={styles.quickSubtitle}>
              {db.especialidades.length} áreas · {db.profesionales.length}{" "}
              médicos
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.quickCard,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/(tabs)/reservas")}
            accessibilityRole="button"
            accessibilityLabel="Ir a mis horas médicas agendadas"
            accessibilityHint="Permite consultar o cancelar tus reservas activas"
          >
            <View style={styles.quickIconBox}>
              <Ionicons
                name="calendar-outline"
                size={24}
                color={theme.colors.primary}
              />
            </View>
            <Text style={styles.quickTitle}>Mis Horas</Text>
            <Text style={styles.quickSubtitle}>{textoCantidadReservas}</Text>
          </Pressable>
        </View>
      </View>

      {/* Especialidades destacadas */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Especialidades disponibles</Text>
          <Pressable
            onPress={() => router.push("/(tabs)/especialidades")}
            accessibilityRole="button"
            accessibilityLabel="Ver todas las especialidades"
            hitSlop={8}
          >
            <Text style={styles.seeAllText}>Ver todas</Text>
          </Pressable>
        </View>

        <View style={styles.specialtyList}>
          {db.especialidades.map((esp) => (
            <Pressable
              key={esp.id}
              style={({ pressed }) => [
                styles.specialtyItem,
                pressed && styles.pressed,
              ]}
              onPress={() =>
                router.push({
                  pathname: "/(tabs)/especialidades",
                  params: { especialidadId: esp.id },
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`Ver profesionales de ${esp.nombre}`}
            >
              <View style={styles.specialtyIconWrap}>
                <Ionicons
                  name={esp.icono as keyof typeof Ionicons.glyphMap}
                  size={20}
                  color={theme.colors.primary}
                />
              </View>
              <View style={styles.specialtyBody}>
                <Text style={styles.specialtyName}>{esp.nombre}</Text>
                <Text style={styles.specialtyDesc} numberOfLines={1}>
                  {esp.descripcion}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.colors.textSecondary}
              />
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.lg,
  },
  heroCard: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  brandTextContainer: {
    flex: 1,
  },
  brandName: {
    fontSize: theme.fontSize.md,
    fontWeight: "700",
    color: theme.colors.white,
  },
  brandSlogan: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.primarySoft,
  },
  welcomeTitle: {
    fontSize: theme.fontSize.xxl,
    fontWeight: "800",
    color: theme.colors.white,
  },
  welcomeSubtitle: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.primarySoft,
    lineHeight: 20,
  },
  infoStrip: {
    marginTop: theme.spacing.xs,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 255, 255, 0.2)",
    gap: 6,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  infoText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.white,
    flex: 1,
  },
  section: {
    gap: theme.spacing.sm,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: "700",
    color: theme.colors.text,
  },
  seeAllText: {
    fontSize: theme.fontSize.sm,
    fontWeight: "600",
    color: theme.colors.primary,
  },
  nextAppointmentCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
    gap: 6,
  },
  nextHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 4,
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: theme.colors.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.full,
  },
  statusPillText: {
    fontSize: theme.fontSize.xs,
    fontWeight: "700",
    color: theme.colors.success,
  },
  nextDateText: {
    fontSize: theme.fontSize.xs,
    fontWeight: "700",
    color: theme.colors.primaryDark,
  },
  nextDoctor: {
    fontSize: theme.fontSize.md,
    fontWeight: "700",
    color: theme.colors.text,
  },
  nextSpecialty: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  nextFooter: {
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: theme.spacing.sm,
  },
  nextPatient: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
    flex: 1,
  },
  linkButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  linkButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: "700",
    color: theme.colors.primary,
  },
  emptyAppointmentCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    alignItems: "center",
    gap: theme.spacing.sm,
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
  quickGrid: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  quickCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    gap: 6,
    minHeight: 112,
  },
  quickIconBox: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  quickTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: "700",
    color: theme.colors.text,
  },
  quickSubtitle: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  specialtyList: {
    gap: theme.spacing.sm,
  },
  specialtyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    gap: theme.spacing.sm,
    minHeight: 64,
  },
  specialtyIconWrap: {
    width: 38,
    height: 38,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  specialtyBody: {
    flex: 1,
    gap: 2,
  },
  specialtyName: {
    fontSize: theme.fontSize.md,
    fontWeight: "600",
    color: theme.colors.text,
  },
  specialtyDesc: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  pressed: {
    opacity: 0.78,
  },
});