import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import dbData from "../data/db.json";
import { Database, Reserva } from "../types";

const db = dbData as Database;

export type NuevaReservaInput = Omit<Reserva, "id" | "creadaEn">;

interface ResultadoReserva {
  ok: boolean;
  error?: string;
  reserva?: Reserva;
}

interface ReservasState {
  reservas: Reserva[];
  agregarReserva: (datos: NuevaReservaInput) => ResultadoReserva;
  cancelarReserva: (reservaId: string) => void;
  esHorarioOcupado: (
    profesionalId: string,
    fecha: string,
    horario: string
  ) => boolean;
  obtenerProximaReserva: () => Reserva | null;
}

function aTimestamp(fecha: string, horario: string): number {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  const [horas, minutos] = horario.split(":").map(Number);
  return new Date(anio, mes - 1, dia, horas, minutos, 0, 0).getTime();
}

export const useReservasStore = create<ReservasState>()(
  persist(
    (set, get) => ({
      reservas: db.reservasIniciales,

      agregarReserva: (datos) => {
        const yaOcupado = get().esHorarioOcupado(
          datos.profesionalId,
          datos.fecha,
          datos.horario
        );

        if (yaOcupado) {
          return {
            ok: false,
            error: "Este horario ya se encuentra reservado.",
          };
        }

        const nuevaReserva: Reserva = {
          ...datos,
          id: `res-${Date.now()}`,
          creadaEn: new Date().toISOString(),
        };

        set((state) => ({
          reservas: [...state.reservas, nuevaReserva],
        }));

        return { ok: true, reserva: nuevaReserva };
      },

      cancelarReserva: (reservaId) => {
        set((state) => ({
          reservas: state.reservas.filter((r) => r.id !== reservaId),
        }));
      },

      esHorarioOcupado: (profesionalId, fecha, horario) => {
        return get().reservas.some(
          (r) =>
            r.profesionalId === profesionalId &&
            r.fecha === fecha &&
            r.horario === horario
        );
      },

      obtenerProximaReserva: () => {
        const ahora = Date.now();
        const futuras = get()
          .reservas.filter((r) => aTimestamp(r.fecha, r.horario) >= ahora)
          .sort(
            (a, b) =>
              aTimestamp(a.fecha, a.horario) - aTimestamp(b.fecha, b.horario)
          );

        return futuras[0] ?? null;
      },
    }),
    {
      name: "norte-salud-reservas-v1",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);