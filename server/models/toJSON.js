/** Shared schema options: the API always returns `id`, never `_id` or internal fields. */
export const schemaOptions = (...hidden) => ({
  timestamps: true,
  toJSON: {
    versionKey: false,
    transform(doc, ret) {
      ret.id = String(ret._id);
      delete ret._id;
      for (const field of hidden) delete ret[field];
      return ret;
    },
  },
});
