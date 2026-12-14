import { asyncHandler } from "../../utils/async-handler.js";

export const home = asyncHandler(async (req, res) => {
  return res.status(200).send("test");
});