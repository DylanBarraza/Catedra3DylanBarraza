import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useReservasStore } from "../../store/useReservasStore";
import { theme } from "../../theme";

export default function TabsLayout() {
  const cantidadReservas = useReservasStore((state) => state.reservas.length);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.borderLight,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.white,
        headerTitleStyle: {
          fontWeight: "700",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Inicio",
          headerTitle: "Norte Salud",
          tabBarAccessibilityLabel: "Ir a pantalla de inicio",
          tabBarIcon: ({ size, focused }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              size={size}
              color={focused ? theme.colors.primary : theme.colors.textSecondary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="especialidades"
        options={{
          title: "Especialidades",
          headerTitle: "Especialidades y Profesionales",
          tabBarAccessibilityLabel: "Explorar especialidades y profesionales",
          tabBarIcon: ({ size, focused }) => (
            <Ionicons
              name={focused ? "medkit" : "medkit-outline"}
              size={size}
              color={focused ? theme.colors.primary : theme.colors.textSecondary}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="reservas"
        options={{
          title: "Mis Horas",
          headerTitle: "Horas Agendadas",
          tabBarAccessibilityLabel: "Ver mis horas médicas agendadas",
          tabBarBadge: cantidadReservas > 0 ? cantidadReservas : undefined,
          tabBarBadgeStyle: {
            backgroundColor: theme.colors.primaryDark,
            color: theme.colors.white,
          },
          tabBarIcon: ({ size, focused }) => (
            <Ionicons
              name={focused ? "calendar" : "calendar-outline"}
              size={size}
              color={focused ? theme.colors.primary : theme.colors.textSecondary}
            />
          ),
        }}
      />
    </Tabs>
  );
}