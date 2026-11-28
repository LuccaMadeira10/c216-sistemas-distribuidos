import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const raiz = fileURLToPath(new URL("../..", import.meta.url));
const frontend = fileURLToPath(new URL("..", import.meta.url));

// portas diferentes das normais pra nao mexer no banco que voce usa no dia a dia
const env = {
  ...process.env,
  API_PORT: "8002",
  DB_PORT: "5434",
  FRONTEND_PORT: "5175",
  NETWORK_NAME: "guardaqui-e2e-network",
  VITE_API_URL: "http://localhost:8002",
  CORS_ORIGINS: "http://localhost:5175,http://127.0.0.1:5175",
  E2E_BASE_URL: "http://localhost:5175",
};
const compose = ["compose", "-p", "guardaqui-e2e"];

function rodar(comando, argumentos, pasta = raiz) {
  const resultado = spawnSync(comando, argumentos, {
    cwd: pasta,
    env,
    stdio: "inherit",
  });
  if (resultado.error) throw resultado.error;
  if (resultado.status !== 0) {
    throw new Error(`${comando} ${argumentos.join(" ")} falhou`);
  }
}

try {
  rodar("docker", [...compose, "up", "-d", "--build", "--wait"]);
  rodar(
    process.execPath,
    ["node_modules/@playwright/test/cli.js", "test"],
    frontend,
  );
} catch (erro) {
  console.error(erro.message);
  process.exitCode = 1;
} finally {
  try {
    rodar("docker", [...compose, "down", "-v", "--remove-orphans"]);
  } catch (erro) {
    console.error(erro.message);
    process.exitCode = 1;
  }
}
