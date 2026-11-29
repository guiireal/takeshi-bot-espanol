import axios from "axios";
import { PREFIX, SPIDER_API_BASE_URL, SPIDER_API_TOKEN } from "../../config.js";
import { DangerError } from "../../errors/index.js";

// shortcut: respaldo para los campos requests_*, que la API elimina el 23/01/2027; bórralo después.
function formatCredits(credits, requests) {
  const value = credits ?? requests;
  return value != null ? Number(value).toLocaleString("es-ES") : "0";
}

export default {
  name: "balance",
  description: "Consulta el saldo de créditos restantes de la Spider X API",
  commands: ["balance", "creditos"],
  usage: `${PREFIX}balance`,
  /**
   * @param {CommandHandleProps} props
   * @returns {Promise<void>}
   */
  handle: async ({ sendSuccessReply, sendWaitReact }) => {
    await sendWaitReact();

    const response = await axios.get(
      `${SPIDER_API_BASE_URL}/saldo?api_key=${SPIDER_API_TOKEN}`,
    );

    if (!response.data.success) {
      throw new DangerError(
        `Error al consultar saldo! ${response.data.message ?? ""}`.trim(),
      );
    }

    const { user, plan, end_date, ...data } = response.data;

    const [year, month, day] = end_date.split("-");
    const total = formatCredits(data.total_credits, data.total_requests);
    const used = formatCredits(data.credits_used, data.requests_used);
    const left = formatCredits(data.credits_left, data.requests_left);

    await sendSuccessReply(`🤖 *Saldo de la Spider X API*
      
👤 *Usuario:* ${user}
📦 *Plan:* ${plan}
📊 *Resumen:* ${used}/${total} créditos
🔢 *Créditos restantes:* ${left}
📅 *Validez del plan:* ${day}/${month}/${year}`);
  },
};
