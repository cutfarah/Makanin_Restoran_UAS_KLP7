import { prisma } from "./prisma";

// APPLICATION LOGGER

export function logInfo(message, context = {}) {
  console.log(JSON.stringify({
    level: "INFO",
    message,
    context,
    timestamp: new Date().toISOString()
  }));
}

export function logWarning(message, context = {}) {
  console.warn(JSON.stringify({
    level: "WARN",
    message,
    context,
    timestamp: new Date().toISOString()
  }));
}

export function logError(message, error, context = {}) {
  console.error(JSON.stringify({
    level: "ERROR",
    message,
    context,
    error: {
      name: error?.name,
      message: error?.message,
      stack: error?.stack
    },
    timestamp: new Date().toISOString()
  }));
}

// DATABASE AUDIT TRAIL

export async function logAudit({
  userId = null,
  action,
  entity = null,
  entityId = null,
  details = null
}) {
  try {
    return await prisma.auditLog.create({
      data: {
        userId,
        action,
        entity,
        entityId,
        ...(details !== null ? { details } : {})
      }
    });
  } catch (error) {
    logError(
      "Gagal menyimpan audit log.",
      error,
      { action, entity, entityId }
    );

    return null;
  }
}