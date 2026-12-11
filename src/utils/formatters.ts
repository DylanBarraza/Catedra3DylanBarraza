const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const MESES_CORTOS = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

export interface FechaOpcion {
  iso: string;
  diaSemana: string;
  diaNumero: string;
  mes: string;
  etiquetaCompleta: string;
}

export function formatCLP(monto: number): string {
  const entero = Math.round(monto).toString();
  return `$${entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

export function getProximasFechas(cantidad = 7): FechaOpcion[] {
  const fechas: FechaOpcion[] = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);

  while (fechas.length < cantidad) {
    // El centro atiende de lunes a sábado (se omite domingo = 0)
    if (cursor.getDay() !== 0) {
      const anio = cursor.getFullYear();
      const mesNum = String(cursor.getMonth() + 1).padStart(2, "0");
      const diaNum = String(cursor.getDate()).padStart(2, "0");
      const diaSemana = DIAS_CORTOS[cursor.getDay()];
      const mes = MESES_CORTOS[cursor.getMonth()];

      fechas.push({
        iso: `${anio}-${mesNum}-${diaNum}`,
        diaSemana,
        diaNumero: diaNum,
        mes,
        etiquetaCompleta: `${diaSemana} ${diaNum} ${mes}`,
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return fechas;
}

export function formatFechaLegible(fechaIso: string): string {
  const partes = fechaIso.split("-").map(Number);
  if (partes.length !== 3) return fechaIso;

  const [anio, mes, dia] = partes;
  const fecha = new Date(anio, mes - 1, dia, 12, 0, 0);
  const diaSemana = DIAS_CORTOS[fecha.getDay()];
  const nombreMes = MESES_CORTOS[fecha.getMonth()];

  return `${diaSemana} ${String(dia).padStart(2, "0")} ${nombreMes} ${anio}`;
}

export function formatearRut(valor: string): string {
  const limpio = valor.replace(/[^0-9kK]/g, "").toUpperCase();
  if (limpio.length <= 1) return limpio;

  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1);
  const cuerpoConPuntos = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return `${cuerpoConPuntos}-${dv}`;
}

// Valida el digito verificador de un RUT chileno a travez del algoritmo del modulo 11
export function validarRut(rut: string): boolean {
  const limpio = rut.replace(/[^0-9kK]/g, "").toUpperCase();
  if (limpio.length < 8 || limpio.length > 9) return false;

  const cuerpo = limpio.slice(0, -1);
  const dvIngresado = limpio.slice(-1);

  if (!/^\d+$/.test(cuerpo)) return false;

  let suma = 0;
  let multiplicador = 2;

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }

  const resto = 11 - (suma % 11);
  const dvEsperado =
    resto === 11 ? "0" : resto === 10 ? "K" : String(resto);

  return dvIngresado === dvEsperado;
}