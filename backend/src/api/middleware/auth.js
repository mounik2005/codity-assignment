import jwt from 'jsonwebtoken';
import { config } from '../../config.js';
import { UnauthorizedError, ForbiddenError } from '../../lib/errors.js';
import { prisma } from '../../db/client.js';

/**
 * Extracts and verifies the JWT from the Authorization header.
 * Attaches the full user object to req.user.
 * Throws UnauthorizedError if the token is missing or invalid.
 */
export async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedError('Missing or malformed Authorization header');
    }

    const token = authHeader.slice(7);
    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret);
    } catch {
      throw new UnauthorizedError('Invalid or expired token');
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      throw new UnauthorizedError('User no longer exists');
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Factory: creates a middleware that checks if req.user has the required role
 * in the organization identified by req.params.orgId (or req.orgId set by a prior middleware).
 *
 * Usage: router.use(requireOrgRole(['OWNER', 'ADMIN']))
 *
 * @param {import('@prisma/client').Role[]} allowedRoles
 */
export function requireOrgRole(allowedRoles) {
  return async (req, _res, next) => {
    try {
      const orgId = req.params.orgId || req.orgId;
      if (!orgId) {
        throw new ForbiddenError('Organization context required');
      }

      const membership = await prisma.orgMember.findUnique({
        where: {
          userId_orgId: { userId: req.user.id, orgId },
        },
        select: { role: true },
      });

      if (!membership || !allowedRoles.includes(membership.role)) {
        throw new ForbiddenError('Insufficient permissions');
      }

      req.orgRole = membership.role;
      next();
    } catch (err) {
      next(err);
    }
  };
}
