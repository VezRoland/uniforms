import { db } from "@uniforms/db"
import type { CreateExpressContextOptions } from "@trpc/server/adapters/express"

export const createContext = ({ req, res }: CreateExpressContextOptions) => ({
  db
})

export type Context = Awaited<ReturnType<typeof createContext>>
