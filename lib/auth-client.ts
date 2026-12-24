import { createAuthClient } from "better-auth/react";

/** Browser side of Better Auth. It calls /api/auth/*, where sign-in attempts are rate limited. */
export const authClient = createAuthClient();
