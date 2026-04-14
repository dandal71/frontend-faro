import { z } from "zod";

export const esquemaPais = z.object({
  codigo: z.string().trim().min(2, "Requerido").max(5, "Max 5 caracteres"),
  nombre: z.string().trim().min(2, "Requerido").max(140, "Max 140 caracteres"),
  activo: z.boolean(),
});

export const esquemaProvincia = z.object({
  paisId: z.string().uuid("Selecciona un pais"),
  codigo: z.string().trim().max(10, "Max 10 caracteres").optional(),
  nombre: z.string().trim().min(2, "Requerido").max(140, "Max 140 caracteres"),
  activo: z.boolean(),
});

export const esquemaLocalidad = z.object({
  provinciaId: z.string().uuid("Selecciona una provincia"),
  nombre: z.string().trim().min(2, "Requerido").max(140, "Max 140 caracteres"),
  codigoPostal: z.string().trim().max(20, "Max 20 caracteres").optional(),
  activo: z.boolean(),
});
