import { router } from "./src/trpc"

export const appRouter = router({})

export type AppRouter = typeof appRouter
