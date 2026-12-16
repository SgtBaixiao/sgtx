export function assertDemoSeedAllowed(
  env: NodeJS.ProcessEnv = process.env
): void {
  if (env.NODE_ENV === "production" && env.ALLOW_DEMO_SEED !== "1") {
    throw new Error(
      "seed-demo 仅用于本地演示，禁止在生产环境（production）运行；如确需演示数据，请显式设置 ALLOW_DEMO_SEED=1。"
    );
  }
}
