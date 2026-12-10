import api from "./api";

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
    const original = await cvService.get(id);
    const title = `${original.title || "Untitled Resume"} (copy)`;
    const content = original.content || {};
    // Store the name as a custom title so the editor's autosave doesn't rename it back.
    return cvService.create({ title, content: { ...content, settings: { ...content.settings, customTitle: title } } });
  },
};
