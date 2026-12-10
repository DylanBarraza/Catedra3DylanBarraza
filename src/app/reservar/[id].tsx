import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import dbData from "../../data/db.json";
import { useReservasStore } from "../../store/useReservasStore";
import { theme } from "../../theme";
import { Database } from "../../types";
import {
  formatCLP,
  formatFechaLegible,
  formatearRut,
  getProximasFechas,
  validarRut,
} from "../../utils/formatters";

const db = dbData as Database;

interface ErroresFormulario {
  horario?: string;
  nombre?: string;
  rut?: string;
  motivo?: string;
}

export default function ReservarScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const profesional = useMemo(
    () => db.profesionales.find((p) => p.id === id),
    [id]
  );

  const fechasDisponibles = useMemo(() => getProximasFechas(7), []);

  // Suscripción al arreglo de reservas para recalcular disponibilidad en tiempo real
  const reservas = useReservasStore((state) => state.reservas);
  const agregarReserva = useReservasStore((state) => state.agregarReserva);
  const esHorarioOcupado = useReservasStore((state) => state.esHorarioOcupado);

  const [fechaSeleccionada, setFechaSeleccionada] = useState(
    fechasDisponibles[0]?.iso ?? ""
  );
  const [horarioSeleccionado, setHorarioSeleccionado] = useState("");
  const [pacienteNombre, setPacienteNombre] = useState("");
  const [pacienteRut, setPacienteRut] = useState("");
  const [motivo, setMotivo] = useState("");
  const [errores, setErrores] = useState<ErroresFormulario>({});

  if (!profesional) {
    return (
      <View style={styles.notFoundContainer}>
        <Ionicons
          name="alert-circle-outline"
          size={40}
          color={theme.colors.danger}
        />
        <Text style={styles.notFoundTitle}>Profesional no encontrado</Text>
        <Text style={styles.notFoundSubtitle}>
          No pudimos cargar la ficha solicitada. Vuelve al listado e intenta de
          nuevo.
        </Text>
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Volver al listado de profesionales"
        >
          <Text style={styles.primaryButtonText}>Volver</Text>
        </Pressable>
      </View>
    );
  }

  const horariosEstado = useMemo(() => {
    return profesional.horariosDisponibles.map((hora) => ({
      hora,
      ocupado: esHorarioOcupado(profesional.id, fechaSeleccionada, hora),
    }));
  }, [profesional, fechaSeleccionada, reservas, esHorarioOcupado]);

  const horariosLibresCount = horariosEstado.filter((h) => !h.ocupado).length;

  const handleSeleccionarFecha = (fechaIso: string) => {
    setFechaSeleccionada(fechaIso);
    if (
      horarioSeleccionado &&
      esHorarioOcupado(profesional.id, fechaIso, horarioSeleccionado)
    ) {
      setHorarioSeleccionado("");
    }
    setErrores((prev) => ({ ...prev, horario: undefined }));
  };

  const handleCambioRut = (texto: string) => {
    setPacienteRut(formatearRut(texto));
    if (errores.rut) {
      setErrores((prev) => ({ ...prev, rut: undefined }));
    }
  };

  const validarFormulario = (): boolean => {
    const nuevosErrores: ErroresFormulario = {};

    if (!horarioSeleccionado) {
      nuevosErrores.horario = "Selecciona un horario disponible para continuar.";
    }

    if (pacienteNombre.trim().length < 3) {
      nuevosErrores.nombre = "Ingresa el nombre completo del paciente.";
    }

    if (!pacienteRut.trim()) {
      nuevosErrores.rut = "Ingresa el RUT del paciente.";
    } else if (!validarRut(pacienteRut)) {
      nuevosErrores.rut = "El RUT ingresado no es válido (ej. 12.345.678-9).";
    }

    if (motivo.trim().length < 5) {
      nuevosErrores.motivo =
        "Describe brevemente el motivo de consulta (mínimo 5 caracteres).";
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleConfirmarReserva = () => {
    if (!validarFormulario()) {
      Alert.alert(
        "Revisa los datos",
        "Por favor completa todos los campos obligatorios antes de confirmar tu reserva."
      );
      return;
    }

    const resultado = agregarReserva({
      profesionalId: profesional.id,
      profesionalNombre: profesional.nombre,
      especialidad: profesional.especialidad,
      valorConsulta: profesional.valorConsulta,
      box: profesional.box,
      fecha: fechaSeleccionada,
      horario: horarioSeleccionado,
      pacienteNombre: pacienteNombre.trim(),
      pacienteRut: pacienteRut.trim(),
      motivo: motivo.trim(),
    });

    if (!resultado.ok) {
      Alert.alert(
        "Horario no disponible",
        resultado.error ?? "Este bloque ya fue reservado. Elige otro horario."
      );
      setHorarioSeleccionado("");
      return;
    }

    Alert.alert(
      "¡Hora médica confirmada!",
      `Tu cita con ${profesional.nombre} quedó agendada para el ${formatFechaLegible(
        fechaSeleccionada
      )} a las ${horarioSeleccionado} hrs (${profesional.box}).`,
      [
        {
          text: "Ver mis horas",
          onPress: () => router.replace("/(tabs)/reservas"),
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Resumen del profesional */}
        <View style={styles.doctorCard}>
          <Image
            source={{ uri: profesional.imagen }}
            style={styles.avatar}
            accessibilityLabel={`Fotografía de ${profesional.nombre}`}
          />
          <View style={styles.doctorInfo}>
            <Text style={styles.specialtyBadge}>{profesional.especialidad}</Text>
            <Text style={styles.doctorName}>{profesional.nombre}</Text>
            <Text style={styles.doctorMeta}>
              {profesional.box} · {formatCLP(profesional.valorConsulta)}
            </Text>
          </View>
        </View>

        {/* Paso 1: Fecha de atención */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Fecha de atención</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.datesRow}
          >
            {fechasDisponibles.map((fecha) => {
              const activa = fechaSeleccionada === fecha.iso;
              return (
                <Pressable
                  key={fecha.iso}
                  style={[styles.dateChip, activa && styles.dateChipActive]}
                  onPress={() => handleSeleccionarFecha(fecha.iso)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: activa }}
                  accessibilityLabel={`Seleccionar fecha ${fecha.etiquetaCompleta}`}
                >
                  <Text
                    style={[
                      styles.dateChipDay,
                      activa && styles.dateChipTextActive,
                    ]}
                  >
                    {fecha.diaSemana}
                  </Text>
                  <Text
                    style={[
                      styles.dateChipNum,
                      activa && styles.dateChipTextActive,
                    ]}
                  >
                    {fecha.diaNumero}
                  </Text>
                  <Text
                    style={[
                      styles.dateChipMonth,
                      activa && styles.dateChipTextActive,
                    ]}
                  >
                    {fecha.mes}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Paso 2: Horario disponible */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>2. Horario disponible</Text>
            <Text style={styles.helperBadge}>
              {horariosLibresCount} disponibles
            </Text>
          </View>

          <View style={styles.slotsGrid}>
            {horariosEstado.map(({ hora, ocupado }) => {
              const seleccionado = horarioSeleccionado === hora && !ocupado;

              return (
                <Pressable
                  key={hora}
                  disabled={ocupado}
                  style={[
                    styles.slotButton,
                    seleccionado && styles.slotButtonSelected,
                    ocupado && styles.slotButtonOccupied,
                  ]}
                  onPress={() => {
                    setHorarioSeleccionado(hora);
                    setErrores((prev) => ({ ...prev, horario: undefined }));
                  }}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: seleccionado,
                    disabled: ocupado,
                  }}
                  accessibilityLabel={
                    ocupado
                      ? `Horario ${hora} horas ocupado`
                      : `Seleccionar horario ${hora} horas`
                  }
                >
                  <Text
                    style={[
                      styles.slotText,
                      seleccionado && styles.slotTextSelected,
                      ocupado && styles.slotTextOccupied,
                    ]}
                  >
                    {hora}
                  </Text>
                  {ocupado && (
                    <Text style={styles.occupiedLabel}>Ocupado</Text>
                  )}
                </Pressable>
              );
            })}
          </View>

          {errores.horario && (
            <Text style={styles.errorText}>{errores.horario}</Text>
          )}
        </View>

        {/* Paso 3: Datos del paciente */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Datos del paciente</Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Nombre completo *</Text>
            <TextInput
              style={[styles.input, errores.nombre && styles.inputError]}
              placeholder="Ej. Dylan Barraza Dorador"
              placeholderTextColor={theme.colors.textSecondary}
              value={pacienteNombre}
              onChangeText={(texto) => {
                setPacienteNombre(texto);
                if (errores.nombre) {
                  setErrores((prev) => ({ ...prev, nombre: undefined }));
                }
              }}
              autoCapitalize="words"
              accessibilityLabel="Nombre completo del paciente"
            />
            {errores.nombre && (
              <Text style={styles.errorText}>{errores.nombre}</Text>
            )}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>RUT del paciente *</Text>
            <TextInput
              style={[styles.input, errores.rut && styles.inputError]}
              placeholder="Ej. 21.852.572-5"
              placeholderTextColor={theme.colors.textSecondary}
              value={pacienteRut}
              onChangeText={handleCambioRut}
              maxLength={12}
              autoCapitalize="characters"
              accessibilityLabel="RUT del paciente"
            />
            {errores.rut && <Text style={styles.errorText}>{errores.rut}</Text>}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Motivo de consulta *</Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                errores.motivo && styles.inputError,
              ]}
              placeholder="Describe brevemente tus síntomas o el motivo de la visita"
              placeholderTextColor={theme.colors.textSecondary}
              value={motivo}
              onChangeText={(texto) => {
                setMotivo(texto);
                if (errores.motivo) {
                  setErrores((prev) => ({ ...prev, motivo: undefined }));
                }
              }}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              accessibilityLabel="Motivo de consulta"
            />
            {errores.motivo && (
              <Text style={styles.errorText}>{errores.motivo}</Text>
            )}
          </View>
        </View>

        {/* Botón de confirmación */}
        <Pressable
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressed,
          ]}
          onPress={handleConfirmarReserva}
          accessibilityRole="button"
          accessibilityLabel="Confirmar reserva médica"
        >
          <Ionicons
            name="checkmark-circle-outline"
            size={20}
            color={theme.colors.white}
          />
          <Text style={styles.primaryButtonText}>Confirmar reserva</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.lg,
  },
  doctorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.borderLight,
  },
  doctorInfo: {
    flex: 1,
    gap: 3,
  },
  specialtyBadge: {
    fontSize: theme.fontSize.xs,
    fontWeight: "700",
    color: theme.colors.primary,
  },
  doctorName: {
    fontSize: theme.fontSize.md,
    fontWeight: "700",
    color: theme.colors.text,
  },
  doctorMeta: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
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
    fontSize: theme.fontSize.md,
    fontWeight: "700",
    color: theme.colors.text,
  },
  helperBadge: {
    fontSize: theme.fontSize.xs,
    fontWeight: "600",
    color: theme.colors.primaryDark,
  },
  datesRow: {
    gap: theme.spacing.sm,
    paddingVertical: 2,
  },
  dateChip: {
    width: 68,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: "center",
    gap: 2,
  },
  dateChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  dateChipDay: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
    fontWeight: "600",
  },
  dateChipNum: {
    fontSize: theme.fontSize.lg,
    fontWeight: "800",
    color: theme.colors.text,
  },
  dateChipMonth: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
  },
  dateChipTextActive: {
    color: theme.colors.white,
  },
  slotsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
  },
  slotButton: {
    width: "31%",
    minHeight: 48,
    paddingVertical: 8,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  slotButtonSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  slotButtonOccupied: {
    backgroundColor: theme.colors.borderLight,
    borderColor: theme.colors.borderLight,
  },
  slotText: {
    fontSize: theme.fontSize.sm,
    fontWeight: "700",
    color: theme.colors.text,
  },
  slotTextSelected: {
    color: theme.colors.white,
  },
  slotTextOccupied: {
    color: theme.colors.textSecondary,
    textDecorationLine: "line-through",
  },
  occupiedLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: theme.colors.danger,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: theme.fontSize.sm,
    fontWeight: "600",
    color: theme.colors.text,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: theme.fontSize.sm,
    color: theme.colors.text,
    minHeight: 46,
  },
  textArea: {
    minHeight: 92,
  },
  inputError: {
    borderColor: theme.colors.danger,
    backgroundColor: "#FFF5F5",
  },
  errorText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.danger,
    fontWeight: "600",
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: theme.colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: theme.radius.md,
    minHeight: 50,
  },
  primaryButtonText: {
    fontSize: theme.fontSize.md,
    fontWeight: "700",
    color: theme.colors.white,
  },
  notFoundContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.background,
    gap: theme.spacing.sm,
  },
  notFoundTitle: {
    fontSize: theme.fontSize.lg,
    fontWeight: "700",
    color: theme.colors.text,
  },
  notFoundSubtitle: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
    textAlign: "center",
    marginBottom: theme.spacing.sm,
  },
  pressed: {
    opacity: 0.8,
  },
});