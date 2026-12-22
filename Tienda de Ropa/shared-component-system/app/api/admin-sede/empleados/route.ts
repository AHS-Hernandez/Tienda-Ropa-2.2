import { NextResponse } from "next/server"
import { requireApiSession, sessionIsResponse } from "@/lib/auth/api"
import { jsonData } from "@/lib/api/json-response"
import { sanitizeRows } from "@/lib/api/sanitize-rows"
import {
  actualizarPerfilLaboral,
  contratarPersonalCompleto,
  getDirectorioRRHH,
  getEmpleadoDetalle,
} from "@/lib/data/persona"
import { crearUsuarioEmpleado } from "@/lib/data/seguridad"
import { desactivarEmpleado } from "@/lib/data/persona"
import { getSqlErrorMessage } from "@/lib/db/errors"

const NIVELES_ADMIN = [2] as const

export async function GET(request: Request) {
  const session = await requireApiSession(["admin-sede"])
  if (sessionIsResponse(session)) return session

  try {
    const idParam = new URL(request.url).searchParams.get("id")
    if (idParam) {
      const detalle = await getEmpleadoDetalle(Number(idParam), session.id_sede)
      if (!detalle) {
        return NextResponse.json(
          { ok: false, message: "Empleado no encontrado en su sede" },
          { status: 404 }
        )
      }
      return jsonData({ ok: true, empleado: sanitizeRows([detalle])[0] })
    }

    const empleados = await getDirectorioRRHH(session.id_sede)
    return jsonData({ ok: true, empleados: sanitizeRows(empleados) })
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: getSqlErrorMessage(error) },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  const session = await requireApiSession(["admin-sede"])
  if (sessionIsResponse(session)) return session

  try {
    const body = await request.json()

    if (body.action === "contratar") {
      const idEmpleado = await contratarPersonalCompleto(session.id_usuario, {
        nombre: String(body.nombre ?? "").trim(),
        apellido: String(body.apellido ?? "").trim(),
        ci: String(body.ci ?? "").trim(),
        telefono: String(body.telefono ?? "").trim(),
        email: String(body.email ?? "").trim(),
        direccion: String(body.direccion ?? "").trim(),
        fechaContratacion: String(body.fecha_contratacion ?? "").trim(),
        salario: Number(body.salario),
        idSede: session.id_sede,
      })

      if (body.crear_usuario && body.username && body.password) {
        const nivel = Number(body.nivel_acceso ?? 2)
        if (!NIVELES_ADMIN.includes(nivel as 2)) {
          return NextResponse.json(
            { ok: false, message: "Admin de sede solo puede crear usuarios vendedor (nivel 2)" },
            { status: 403 }
          )
        }
        await crearUsuarioEmpleado(session.id_usuario, {
          idEmpleado,
          username: String(body.username).trim(),
          password: String(body.password),
          nivelAcceso: nivel,
          idSede: session.id_sede,
        })
      }

      return jsonData({
        ok: true,
        id_empleado: idEmpleado,
        message: "Empleado contratado en su sede",
      })
    }

    if (body.action === "editar_salario") {
      const idEmpleado = Number(body.id_empleado)
      const existe = await getEmpleadoDetalle(idEmpleado, session.id_sede)
      if (!existe) {
        return NextResponse.json(
          { ok: false, message: "No puede editar empleados de otra sede" },
          { status: 403 }
        )
      }
      await actualizarPerfilLaboral({
        idEmpleado,
        salario: Number(body.salario),
      })
      return jsonData({ ok: true, message: "Salario actualizado" })
    }

    if (body.action === "desactivar") {
      const idEmpleado = Number(body.id_empleado)
      if (!idEmpleado) {
        return NextResponse.json({ ok: false, message: "id_empleado requerido" }, { status: 400 })
      }
      // Admin de sede puede desactivar empleados de su sede
      const existe = await getEmpleadoDetalle(idEmpleado, session.id_sede)
      if (!existe) {
        return NextResponse.json({ ok: false, message: "Empleado no encontrado en su sede" }, { status: 403 })
      }
      await desactivarEmpleado(idEmpleado)
      return jsonData({ ok: true, message: "Empleado desactivado" })
    }

    return NextResponse.json({ ok: false, message: "Acción no válida" }, { status: 400 })
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: getSqlErrorMessage(error) },
      { status: 400 }
    )
  }
}
