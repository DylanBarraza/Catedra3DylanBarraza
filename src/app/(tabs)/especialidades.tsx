import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { ProfesionalCard } from "../../components/ProfesionalCard";
import dbData from "../../data/db.json";
import { theme } from "../../theme";
import { Database } from "../../types";

const db = dbData as Database;

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export default function EspecialidadesScreen() {
  const router = useRouter();
  const { especialidadId } = useLocalSearchParams<{
    especialidadId?: string;
  }>();

  const [busqueda, setBusqueda] = useState("");
  const [especialidadActiva, setEspecialidadActiva] = useState("todas");

  useEffect(() => {
    if (especialidadId) {
      setEspecialidadActiva(especialidadId);
    }
  }, [especialidadId]);

  const profesionalesFiltrados = useMemo(() => {
    const consulta = normalizarTexto(busqueda);

    return db.profesionales.filter((prof) => {
      const coincideEspecialidad =
        especialidadActiva === "todas" ||
        prof.especialidadId === especialidadActiva;

      const coincideNombre =
        consulta.length === 0 ||
        normalizarTexto(prof.nombre).includes(consulta);

      return coincideEspecialidad && coincideNombre;
    });
  }, [busqueda, especialidadActiva]);

  const hayFiltrosActivos =
    busqueda.trim().length > 0 || especialidadActiva !== "todas";

  const limpiarFiltros = () => {
    setBusqueda("");
    setEspecialidadActiva("todas");
  };

  const irAReservar = (profesionalId: string) => {
    router.push({
      pathname: "/reservar/[id]",
      params: { id: profesionalId },
    });
  };

  return (
    <View style={styles.screen}>
      {/* Buscador y filtros */}
      <View style={styles.controlsContainer}>
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={20}
            color={theme.colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar profesional por nombre..."
            placeholderTextColor={theme.colors.textSecondary}
            value={busqueda}
            onChangeText={setBusqueda}
            returnKeyType="search"
            accessibilityLabel="Buscar profesional por nombre"
          />
          {busqueda.length > 0 && (
            <Pressable
              onPress={() => setBusqueda("")}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Limpiar búsqueda"
            >
              <Ionicons
                name="close-circle"
                size={20}
                color={theme.colors.textSecondary}
              />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContent}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable
            style={[
              styles.chip,
              especialidadActiva === "todas" && styles.chipActive,
            ]}
            onPress={() => setEspecialidadActiva("todas")}
            accessibilityRole="button"
            accessibilityState={{ selected: especialidadActiva === "todas" }}
            accessibilityLabel="Filtrar por todas las especialidades"
          >
            <Text
              style={[
                styles.chipText,
                especialidadActiva === "todas" && styles.chipTextActive,
              ]}
            >
              Todas
            </Text>
          </Pressable>

          {db.especialidades.map((esp) => {
            const activa = especialidadActiva === esp.id;
            return (
              <Pressable
                key={esp.id}
                style={[styles.chip, activa && styles.chipActive]}
                onPress={() => setEspecialidadActiva(esp.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: activa }}
                accessibilityLabel={`Filtrar por ${esp.nombre}`}
              >
                <Ionicons
                  name={esp.icono as keyof typeof Ionicons.glyphMap}
                  size={15}
                  color={activa ? theme.colors.white : theme.colors.primary}
                />
                <Text
                  style={[styles.chipText, activa && styles.chipTextActive]}
                >
                  {esp.nombre}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.resultsBar}>
          <Text style={styles.resultsText}>
            {profesionalesFiltrados.length === 1
              ? "1 profesional disponible"
              : `${profesionalesFiltrados.length} profesionales disponibles`}
          </Text>
          {hayFiltrosActivos && (
            <Pressable
              onPress={limpiarFiltros}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Limpiar filtros aplicados"
            >
              <Text style={styles.clearLink}>Limpiar filtros</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Lista de profesionales */}
      <FlatList
        data={profesionalesFiltrados}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <ProfesionalCard profesional={item} onReservar={irAReservar} />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons
              name="search-outline"
              size={36}
              color={theme.colors.textSecondary}
            />
            <Text style={styles.emptyTitle}>Sin resultados</Text>
            <Text style={styles.emptySubtitle}>
              No encontramos profesionales que coincidan con tu búsqueda o
              filtro actual.
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.resetButton,
                pressed && styles.pressed,
              ]}
              onPress={limpiarFiltros}
              accessibilityRole="button"
              accessibilityLabel="Mostrar todos los profesionales"
            >
              <Text style={styles.resetButtonText}>Ver todos</Text>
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
  controlsContainer: {
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  searchBox: {
    marginHorizontal: theme.spacing.md,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: 12,
    minHeight: 46,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: theme.fontSize.sm,
    color: theme.colors.text,
    paddingVertical: 8,
  },
  chipsContent: {
    paddingHorizontal: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: theme.radius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    minHeight: 38,
  },
  chipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  chipText: {
    fontSize: theme.fontSize.xs,
    fontWeight: "600",
    color: theme.colors.text,
  },
  chipTextActive: {
    color: theme.colors.white,
  },
  resultsBar: {
    paddingHorizontal: theme.spacing.md,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  resultsText: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.textSecondary,
    fontWeight: "600",
  },
  clearLink: {
    fontSize: theme.fontSize.xs,
    color: theme.colors.primary,
    fontWeight: "700",
  },
  listContent: {
    padding: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  emptyState: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    alignItems: "center",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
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
  resetButton: {
    marginTop: theme.spacing.xs,
    backgroundColor: theme.colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: theme.radius.md,
    minHeight: 44,
    justifyContent: "center",
  },
  resetButtonText: {
    fontSize: theme.fontSize.sm,
    fontWeight: "700",
    color: theme.colors.white,
  },
  pressed: {
    opacity: 0.8,
  },
});