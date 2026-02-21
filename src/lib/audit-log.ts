import { prisma } from "@/lib/db";

export const AdminActions = {
  USER_SUSPENDED: "USER_SUSPENDED",
  USER_UNSUSPENDED: "USER_UNSUSPENDED",
  USER_ROLE_CHANGED: "USER_ROLE_CHANGED",
  USER_DELETED: "USER_DELETED",
  COMPANY_CREATED: "COMPANY_CREATED",
  COMPANY_UPDATED: "COMPANY_UPDATED",
  COMPANY_DEACTIVATED: "COMPANY_DEACTIVATED",
  COMPANY_REACTIVATED: "COMPANY_REACTIVATED",
  JOB_DEACTIVATED: "JOB_DEACTIVATED",
  JOB_REACTIVATED: "JOB_REACTIVATED",
  JOB_DELETED: "JOB_DELETED",
  REFERRER_SUSPENDED: "REFERRER_SUSPENDED",
  REFERRER_UNSUSPENDED: "REFERRER_UNSUSPENDED",
  SCRAPE_TRIGGERED: "SCRAPE_TRIGGERED",
  DOMAIN_ADDED: "DOMAIN_ADDED",
  DOMAIN_DELETED: "DOMAIN_DELETED",
  SETTINGS_UPDATED: "SETTINGS_UPDATED",
} as const;

export type AdminAction = (typeof AdminActions)[keyof typeof AdminActions];

interface CreateAuditLogParams {
  adminId: string;
  action: AdminAction;
  targetType: string;
  targetId?: string;
  details?: Record<string, any>;
  request?: Request;
}

export async function createAuditLog({
  adminId,
  action,
  targetType,
  targetId,
  details,
  request,
}: CreateAuditLogParams) {
  try {
    return await prisma.adminAuditLog.create({
      data: {
        adminId,
        action,
        targetType,
        targetId,
        details: details || {},
        ipAddress: request?.headers.get("x-forwarded-for") || undefined,
        userAgent: request?.headers.get("user-agent") || undefined,
      },
    });
  } catch (error) {
    console.error("[Audit] Failed to create audit log:", error);
  }
}

export async function getAuditLogs(params: {
  adminId?: string;
  action?: string;
  targetType?: string;
  targetId?: string;
  page?: number;
  limit?: number;
}) {
  const {
    adminId,
    action,
    targetType,
    targetId,
    page = 1,
    limit = 20,
  } = params;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (adminId) where.adminId = adminId;
  if (action) where.action = action;
  if (targetType) where.targetType = targetType;
  if (targetId) where.targetId = targetId;

  const [logs, total] = await Promise.all([
    prisma.adminAuditLog.findMany({
      where,
      include: {
        admin: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.adminAuditLog.count({ where }),
  ]);

  return { logs, total, page, limit };
}
