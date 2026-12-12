export type UserRole = "owner" | "member";
export type ResourceVisibility = "public" | "private" | "restricted";

export interface AuthenticatedViewer {
  userId: string;
  username: string;
  displayName: string;
  role: UserRole;
  circleIds: string[];
  hasSecretSpacePass: boolean;
}

export type ViewerContext = AuthenticatedViewer | null;

export interface VisibilityPolicy {
  visibility: ResourceVisibility;
  allowedCircleIds: string[];
  allowedUserIds: string[];
}

export class ForbiddenError extends Error {
  readonly status = 403;
  constructor(message = "Forbidden") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends Error {
  readonly status = 404;
  constructor(message = "Not found") {
    super(message);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends Error {
  readonly status = 400;
  constructor(message = "Validation error") {
    super(message);
    this.name = "ValidationError";
  }
}

export function isOwner(viewer: ViewerContext): viewer is AuthenticatedViewer & { role: "owner" } {
  return viewer !== null && viewer.role === "owner";
}

export function requireOwner(viewer: ViewerContext): asserts viewer is AuthenticatedViewer & { role: "owner" } {
  if (!isOwner(viewer)) {
    throw new ForbiddenError("Owner access required");
  }
}

export function canViewResource(viewer: ViewerContext, policy: VisibilityPolicy): boolean {
  if (isOwner(viewer)) {
    return true;
  }

  if (policy.visibility === "public") {
    return true;
  }

  if (policy.visibility === "private") {
    return false;
  }

  // restricted
  if (!viewer) {
    return false;
  }

  if (policy.allowedUserIds.includes(viewer.userId)) {
    return true;
  }

  if (policy.allowedCircleIds.length > 0 && viewer.circleIds.length > 0) {
    const circleSet = new Set(viewer.circleIds);
    return policy.allowedCircleIds.some((id) => circleSet.has(id));
  }

  return false;
}

export function canEnterSecretSpace(viewer: ViewerContext): boolean {
  if (!viewer) {
    return false;
  }
  return viewer.role === "owner" || viewer.hasSecretSpacePass === true;
}
