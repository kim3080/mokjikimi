import { register } from "node:module"
import { pathToFileURL } from "node:url"

register("./src/lib/alias-loader.mjs", pathToFileURL("./"))
