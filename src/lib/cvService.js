import api from "./api";
import { copyOf } from "./resume";

// All resume (CV) endpoints in one place. Components never build URLs themselves.
export const cvService = {
  list: () => api.get("/cv").then((res) => res.data.cvs || []),

  get: (id) => api.get(`/cv/${id}`).then((res) => res.data.cv),

  // `template` is kept as "default" for backend compatibility; the chosen
  // design lives in content.settings.template.
  create: ({ title = "Untitled Resume", content = {} } = {}) =>
    api.post("/cv", { title, content, template: "default" }).then((res) => res.data.cv),

  update: (id, body) => api.put(`/cv/${id}`, body).then((res) => res.data.cv),

  remove: (id) => api.delete(`/cv/${id}`),

  async duplicate(id) {
    return cvService.create(copyOf(await cvService.get(id)));
  },
};
