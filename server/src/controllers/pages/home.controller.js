import { asyncHandler } from "../../utils/async-handler.js";

export const home = asyncHandler(async (req, res) => {
  const q=102
  return res.status(200).send(`${q}`);
});