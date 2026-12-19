import { ContactMessage } from "../models/ContactMessage.js";

export const mongoContactRepository = {
  async createContactMessage(doc) {
    const created = await ContactMessage.create(doc);
    return created.toObject();
  },
};
