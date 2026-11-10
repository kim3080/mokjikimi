export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const url = new URL(`./src/${specifier.slice(2)}.ts`, new URL(`file://${process.cwd()}/`))
    return nextResolve(url.href, context)
  }
  return nextResolve(specifier, context)
}
