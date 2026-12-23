import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

// Вигадані дані замість API компанії
const orders: Record<string, { status: string; item: string; delivery: string }> = {
  "4512": { status: "У дорозі", item: "Кросівки", delivery: "Нова пошта" },
  "4513": { status: "Доставлено", item: "Рюкзак", delivery: "Укрпошта" },
  "4514": { status: "У дорозі", item: "Навушники", delivery: "Нова пошта" },
};

// Відповідь інструмента в форматі MCP
const reply = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data) }],
});

serveStdio(() => {
  const server = new McpServer({ name: "shop", version: "1.0.0" });

  server.registerTool(
    "get_order",
    {
      description: "Повертає статус замовлення за номером",
      inputSchema: z.object({ orderId: z.string() }),
    },
    async ({ orderId }) => reply(orders[orderId] ?? { error: "Замовлення не знайдено" }),
  );

  server.registerTool(
    "list_orders_in_transit",
    { description: "Повертає всі замовлення, які ще в дорозі" },
    async () =>
      reply(
        Object.entries(orders)
          .filter(([, order]) => order.status === "У дорозі")
          .map(([id, order]) => ({ id, ...order })),
      ),
  );

  return server;
});