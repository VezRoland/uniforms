import { appRouter } from "@uniforms/trpc"
import * as trpcExpress from "@trpc/server/adapters/express"
import { createContext } from "@uniforms/trpc/src/context"
import express from "express"

const app = express()

app.use(
  "/trpc",
  trpcExpress.createExpressMiddleware({
    router: appRouter,
    createContext
  })
)

app.listen(3000)
